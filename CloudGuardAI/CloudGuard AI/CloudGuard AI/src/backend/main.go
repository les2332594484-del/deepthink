package main

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var db *gorm.DB

type Vulnerability struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Severity    string    `json:"severity"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
}

func initDB() error {
	dsn := "host=postgres user=cloudguard password=cloudguard dbname=cloudguard port=5432 sslmode=disable"
	var err error

	// 重试连接数据库
	for i := 0; i < 5; i++ {
		db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
		if err != nil {
			log.Printf("Failed to connect to database (attempt %d/5): %v", i+1, err)
			time.Sleep(3 * time.Second)
			continue
		}
		break
	}

	if err != nil {
		return fmt.Errorf("failed to connect to database after retries: %v", err)
	}

	// 自动迁移
	err = db.AutoMigrate(&Vulnerability{})
	if err != nil {
		return fmt.Errorf("failed to migrate database: %v", err)
	}

	log.Println("Database connection established successfully")
	return nil
}

func main() {
	// 初始化数据库连接
	if err := initDB(); err != nil {
		log.Printf("Database initialization failed: %v", err)
		log.Println("Starting server without database...")
	}

	r := gin.Default()

	// 添加 CORS 中间件
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// 健康检查端点 - 不依赖数据库
	r.GET("/api/health", func(c *gin.Context) {
		status := "ok"
		message := "CloudGuard AI Backend is running"

		if db == nil {
			status = "warning"
			message = "Backend is running but database is not connected"
		}

		c.JSON(http.StatusOK, gin.H{
			"status":  status,
			"message": message,
			"timestamp": time.Now().Unix(),
		})
	})

	// 根路径
	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "Welcome to CloudGuard AI API",
			"version": "1.0",
			"endpoints": gin.H{
				"health": "/api/health",
				"dashboard": "/api/dashboard",
				"vulnerabilities": "/api/vulnerabilities",
			},
		})
	})

	// API 组
	api := r.Group("/api")
	{
		// 仪表板数据
		api.GET("/dashboard", getDashboard)

		// 漏洞相关接口
		api.GET("/vulnerabilities", getVulnerabilities)
		api.POST("/vulnerabilities", createVulnerability)
	}

	log.Println("Server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

func getDashboard(c *gin.Context) {
	// 返回模拟的仪表板数据
	c.JSON(http.StatusOK, gin.H{
		"servers_monitored": 24,
		"active_threats": 3,
		"protected_systems": 21,
		"threat_level": "medium",
		"last_scan": time.Now().Add(-30 * time.Minute).Format(time.RFC3339),
	})
}

func getVulnerabilities(c *gin.Context) {
	var vulnerabilities []Vulnerability

	if db != nil {
		db.Find(&vulnerabilities)
	} else {
		// 返回模拟数据
		vulnerabilities = []Vulnerability{
			{
				ID:          1,
				Title:       "Unauthorized Access Attempt",
				Description: "Multiple failed login attempts detected",
				Severity:    "High",
				Status:      "Active",
				CreatedAt:   time.Now().Add(-2 * time.Hour),
			},
			{
				ID:          2,
				Title:       "DDoS Attack Detected",
				Description: "Unusual traffic patterns detected",
				Severity:    "Medium",
				Status:      "Monitoring",
				CreatedAt:   time.Now().Add(-1 * time.Hour),
			},
		}
	}

	c.JSON(http.StatusOK, vulnerabilities)
}

func createVulnerability(c *gin.Context) {
	var vulnerability Vulnerability
	if err := c.ShouldBindJSON(&vulnerability); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	vulnerability.CreatedAt = time.Now()

	if db != nil {
		db.Create(&vulnerability)
	}

	c.JSON(http.StatusCreated, vulnerability)
}