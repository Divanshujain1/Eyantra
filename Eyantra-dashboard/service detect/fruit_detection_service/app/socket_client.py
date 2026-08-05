import socketio
import time

class DetectionSocketClient:
    def __init__(self, server_url):
        self.sio = socketio.Client(reconnection=True, request_timeout=10, logger=True, engineio_logger=True)
        self.server_url = server_url
        self.connected = False

        @self.sio.event
        def connect():
            print("Connected to backend via Socket.io")
            self.connected = True

        @self.sio.event
        def disconnect():
            print("Disconnected from backend")
            self.connected = False

        @self.sio.event
        def connect_error(data):
            print("Connection failed")

    def connect(self):
        try:
            self.sio.connect(self.server_url)
        except Exception as e:
            print(f"Failed to connect to {self.server_url}: {e}")

    def send_detection(self, label, confidence):
        if self.connected:
            data = {
                "label": label,
                "confidence": float(confidence),
                "timestamp": time.time()
            }
            self.sio.emit('fruit_detected', data)
            # print(f"Sent: {data}")
        else:
            print("Warning: Socket not connected. Data not sent.")

    def disconnect(self):
        self.sio.disconnect()
