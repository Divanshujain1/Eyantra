import cv2
import numpy as np

def compute_lbp_rot_score(image):
    """
    Computes texture-based rot confidence using LBP.
    Output: 0–100 (higher = more spoilage)
    """

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, (128, 128))

    lbp = np.zeros_like(gray, dtype=np.uint8)

    for i in range(1, gray.shape[0] - 1):
        for j in range(1, gray.shape[1] - 1):
            center = gray[i, j]
            code = 0
            code |= (gray[i-1, j-1] > center) << 7
            code |= (gray[i-1, j  ] > center) << 6
            code |= (gray[i-1, j+1] > center) << 5
            code |= (gray[i,   j+1] > center) << 4
            code |= (gray[i+1, j+1] > center) << 3
            code |= (gray[i+1, j  ] > center) << 2
            code |= (gray[i+1, j-1] > center) << 1
            code |= (gray[i,   j-1] > center) << 0
            lbp[i, j] = code

    hist, _ = np.histogram(lbp.ravel(), bins=256, range=(0, 256))
    hist = hist.astype("float")
    hist /= (hist.sum() + 1e-6)

    entropy = -np.sum(hist * np.log2(hist + 1e-6))

    # Normalize entropy → 0–100
    rot_score = np.clip((entropy / 8.0) * 100, 0, 100)
    return rot_score
