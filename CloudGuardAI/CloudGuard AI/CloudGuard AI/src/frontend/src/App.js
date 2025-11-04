import React, { useState, useEffect } from 'react';
import { Layout, Card, Statistic, Table, Alert } from 'antd';
import { CloudServerOutlined, SecurityScanOutlined, WarningOutlined } from '@ant-design/icons';
import axios from 'axios';
import './App.css';

const { Header, Content } = Layout;

function App() {
  const [systemStatus, setSystemStatus] = useState('checking');
  const [threats, setThreats] = useState([]);
  const [metrics, setMetrics] = useState({
    servers: 0,
    threats: 0,
    protected: 0
  });

  useEffect(() => {
    checkBackendStatus();
    // Ä£ÄâÊý¾Ý
    setThreats([
      { key: 1, type: 'Unauthorized Access', severity: 'High', time: '2024-01-15 14:30' },
      { key: 2, type: 'DDoS Attack', severity: 'Medium', time: '2024-01-15 13:45' },
      { key: 3, type: 'Malware Detection', severity: 'Low', time: '2024-01-15 12:20' }
    ]);
    setMetrics({
      servers: 24,
      threats: 3,
      protected: 21
    });
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await axios.get('/api/health');
      if (response.status === 200) {
        setSystemStatus('connected');
      }
    } catch (error) {
      setSystemStatus('disconnected');
      console.error('Backend connection failed:', error);
    }
  };

  const columns = [
    {
      title: 'Threat Type',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity) => {
        const color = severity === 'High' ? 'red' : severity === 'Medium' ? 'orange' : 'green';
        return <span style={{ color, fontWeight: 'bold' }}>{severity}</span>;
      },
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
    },
  ];

  const getStatusIndicator = () => {
    if (systemStatus === 'connected') return '?? Connected';
    if (systemStatus === 'disconnected') return '?? Disconnected';
    return '?? Checking...';
  };

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="header-content">
          <SecurityScanOutlined className="logo" />
          <h1>CloudGuard AI</h1>
          <div className={'status-indicator ' + systemStatus}>
            {getStatusIndicator()}
          </div>
        </div>
      </Header>
      
      <Content className="app-content">
        {systemStatus === 'disconnected' && (
          <Alert
            message="Backend Connection Failed"
            description="Unable to connect to the CloudGuard AI backend service. Please check if the backend is running."
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        <div className="metrics-row">
          <Card className="metric-card">
            <Statistic
              title="Protected Servers"
              value={metrics.servers}
              prefix={<CloudServerOutlined />}
            />
          </Card>
          <Card className="metric-card">
            <Statistic
              title="Active Threats"
              value={metrics.threats}
              valueStyle={{ color: metrics.threats > 0 ? '#cf1322' : '#3f8600' }}
              prefix={<WarningOutlined />}
            />
          </Card>
          <Card className="metric-card">
            <Statistic
              title="Secure Systems"
              value={metrics.protected}
              valueStyle={{ color: '#3f8600' }}
              prefix={<SecurityScanOutlined />}
            />
          </Card>
        </div>

        <Card title="Recent Security Threats" style={{ marginTop: 16 }}>
          <Table 
            dataSource={threats} 
            columns={columns} 
            pagination={false}
            size="small"
          />
        </Card>
      </Content>
    </Layout>
  );
}

export default App;
