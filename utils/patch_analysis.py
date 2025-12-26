import cv2
import numpy as np

def compute_patch_spoilage(frame, grid_size=3):
    """
    Computes patch-level spoilage percentage using HSV color detection.
    """
    h, w, _ = frame.shape
    ph, pw = h // grid_size, w // grid_size

    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    spoilage_matrix = np.zeros((grid_size, grid_size))

    for i in range(grid_size):
        for j in range(grid_size):
            patch = hsv[i*ph:(i+1)*ph, j*pw:(j+1)*pw]
            h_chan, s_chan, v_chan = cv2.split(patch)
            # Rotten if low saturation & low value
            rotten_mask = (s_chan < 60) & (v_chan < 100)
            spoilage_matrix[i, j] = np.mean(rotten_mask) * 100

    overall_spoilage = np.mean(spoilage_matrix)
    return overall_spoilage, spoilage_matrix
