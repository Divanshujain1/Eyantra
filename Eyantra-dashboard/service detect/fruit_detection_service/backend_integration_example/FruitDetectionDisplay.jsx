import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';

const SOCKET_SERVER_URL = "http://your-nodejs-backend-ip:5000";

const FruitDetectionDisplay = () => {
    const [detection, setDetection] = useState(null);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const socket = io(SOCKET_SERVER_URL);

        socket.on('fruit_update', (data) => {
            console.log('Update received:', data);
            setDetection(data);
            setHistory(prev => [data, ...prev].slice(0, 10)); // Keep last 10
        });

        return () => socket.disconnect();
    }, []);

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial' }}>
            <h1>Real-time Fruit Freshness Detection</h1>

            {detection ? (
                <div style={{
                    border: '2px solid #007bff',
                    padding: '20px',
                    borderRadius: '10px',
                    backgroundColor: '#f0f8ff'
                }}>
                    <h2 style={{ color: '#007bff' }}>Current Detection</h2>
                    <p><strong>Label:</strong> {detection.label}</p>
                    <p><strong>Confidence:</strong> {(detection.confidence * 100).toFixed(1)}%</p>
                    <p><strong>Time:</strong> {new Date(detection.timestamp * 1000).toLocaleTimeString()}</p>
                </div>
            ) : (
                <p>Waiting for detection data...</p>
            )}

            <h3>Recent Activity</h3>
            <ul>
                {history.map((item, index) => (
                    <li key={index}>
                        {item.label} - {(item.confidence * 100).toFixed(0)}% at {new Date(item.timestamp * 1000).toLocaleTimeString()}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default FruitDetectionDisplay;
