import board
import adafruit_sgp30
import adafruit_dht
import time

class RealSensor:
    """
    Real VOC + Temp + Humidity sensor on Raspberry Pi
    """
    def __init__(self):
        self.sgp = adafruit_sgp30.Adafruit_SGP30(board.I2C())
        self.sgp.iaq_init()

        self.dht = adafruit_dht.DHT22(board.D4)
        time.sleep(2)

    def read(self):
        voc_ppm = self.sgp.tvoc
        temp_c = self.dht.temperature
        humidity = self.dht.humidity
        return voc_ppm, temp_c, humidity


def calculate_voc_score(voc_ppm, temp_c, humidity):
    voc_factor = max(0, min(1, 1 - voc_ppm / 1000))
    temp_factor = 1.0 if temp_c <= 25 else 0.85
    hum_factor = 1.0 if humidity >= 50 else 0.9
    return voc_factor * temp_factor * hum_factor
