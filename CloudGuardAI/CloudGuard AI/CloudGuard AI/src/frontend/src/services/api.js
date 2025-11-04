import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

export const getDashboardData = async () => {
    try {
        const response = await api.get('/api/dashboard');
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        // 返回演示数据
        return {
            securityScore: 85,
            criticalVulns: 3,
            attacksBlocked: 1247,
            predictedRisks: 8
        };
    }
};

export const getVulnerabilities = async () => {
    try {
        const response = await api.get('/api/vulnerabilities');
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        // 返回演示数据
        return [
            {
                id: 1,
                title: 'SQL注入漏洞',
                severity: 'CRITICAL',
                cvss_score: 9.8,
                status: '待修复'
            },
            {
                id: 2,
                title: 'XSS跨站脚本',
                severity: 'HIGH',
                cvss_score: 8.2,
                status: '已修复'
            },
            {
                id: 3,
                title: '敏感信息泄露',
                severity: 'MEDIUM',
                cvss_score: 6.5,
                status: '处理中'
            }
        ];
    }
};