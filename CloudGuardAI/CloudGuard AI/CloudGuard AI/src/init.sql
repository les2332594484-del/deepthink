-- 创建漏洞表
CREATE TABLE IF NOT EXISTS vulnerabilities (
                                               id SERIAL PRIMARY KEY,
                                               title VARCHAR(500) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    cvss_score DECIMAL(3,1),
    status VARCHAR(50) DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- 插入初始数据
INSERT INTO vulnerabilities (title, severity, cvss_score, status) VALUES
                                                                      ('SQL注入漏洞', 'CRITICAL', 9.8, '待修复'),
                                                                      ('XSS跨站脚本', 'HIGH', 8.2, '已修复'),
                                                                      ('敏感信息泄露', 'MEDIUM', 6.5, '处理中');