import random

class DummySensorSimulator:
    """
    Dummy sensor values when hardware is NOT available
    """
    def __init__(self):
        self.voc_ppm = 15
        self.temp_c = 25
        self.humidity = 55

    def read(self):
        self.voc_ppm += random.uniform(-2, 3)
        self.voc_ppm = max(0, min(60, self.voc_ppm))

        self.temp_c += random.uniform(-0.3, 0.3)
        self.temp_c = max(22, min(30, self.temp_c))

        self.humidity += random.uniform(-1, 1)
        self.humidity = max(45, min(70, self.humidity))

        return self.voc_ppm, self.temp_c, self.humidity


def calculate_voc_score(voc_ppm, temp_c, humidity):
    voc_factor = max(0, min(1, 1 - voc_ppm / 100))
    temp_factor = 1.0 if temp_c <= 25 else 0.85
    hum_factor = 1.0 if humidity >= 50 else 0.9
    return voc_factor * temp_factor * hum_factor
