def fused_grade_and_shelf_life(pred_label, cnn_conf, patch_spoilage_pct):
    """
    Fusion of CNN + Patch spoilage for score
    """
    base_score = cnn_conf * (100 - patch_spoilage_pct)/100
    if base_score > 0.8:
        grade = 'A'
    elif base_score > 0.6:
        grade = 'B'
    else:
        grade = 'C'
    remaining_days = int(base_score * 10)
    return grade, remaining_days, base_score

def weighted_fusion(cnn_score, voc_score, cnn_weight=0.7, voc_weight=0.3):
    """
    Weighted fusion of CNN+Patch score and VOC/Temp score
    """
    final_score = cnn_weight * cnn_score + voc_weight * voc_score
    if final_score > 0.8:
        grade = 'A'
    elif final_score > 0.6:
        grade = 'B'
    else:
        grade = 'C'
    remaining_days = int(final_score * 10)
    return grade, remaining_days, final_score
