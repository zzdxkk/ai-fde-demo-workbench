#!/usr/bin/env python3
"""
解析客户需求文本，按关键词归类到具体场景，并给出建议方案。

用法：
    python3 parse_requirements.py                 # 批量读取同目录 customers.csv
    python3 parse_requirements.py --text "一段客户诉求"

仅使用 Python 标准库，输出 JSON。
"""

import argparse
import csv
import json
from pathlib import Path

# 场景关键词：左侧是场景标识，右侧是命中词。
KEYWORDS = {
    "qa": ["答疑", "提问", "解题", "题目", "不会做", "课后疑问"],
    "assessment": ["学情", "测评", "薄弱", "总结", "掌握情况", "学习情况", "错题"],
    "enrollment": ["招生", "报名", "课程", "班型", "价格", "咨询课程", "顾问"],
    "support": ["客服", "售后", "退换", "投诉", "常见问题", "规则", "门店咨询"],
}

# 每个场景对应的交付建议（与 prompt_templates.json 保持一致）。
SCENE_META = {
    "qa": {
        "name": "智能答疑",
        "prototype": "对话式答疑卡片：分步提示，引导学生自己推导。",
    },
    "assessment": {
        "name": "学情测评",
        "prototype": "学情报告卡片：掌握情况、薄弱知识点与练习建议。",
    },
    "enrollment": {
        "name": "招生咨询",
        "prototype": "咨询对话卡片：课程要点答复，线索转交顾问。",
    },
    "support": {
        "name": "客户客服",
        "prototype": "客服对话卡片：常见问题自动答复，复杂诉求转人工。",
    },
}

SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_CSV = SCRIPT_DIR / "customers.csv"


def classify(text: str) -> dict:
    """统计每个场景命中的关键词，取命中最多的场景。"""
    scores = {}
    matched = {}
    for scene, words in KEYWORDS.items():
        hits = [w for w in words if w in text]
        if hits:
            scores[scene] = len(hits)
            matched[scene] = hits

    if not scores:
        return {
            "scene": "unknown",
            "scene_name": "待人工访谈",
            "matched_keywords": [],
            "suggestion": "需求描述不明确，先安排客户访谈，再判断场景。",
        }

    scene = max(scores, key=scores.get)
    meta = SCENE_META[scene]
    return {
        "scene": scene,
        "scene_name": meta["name"],
        "matched_keywords": matched[scene],
        "suggestion": meta["prototype"],
    }


def parse_csv(csv_path: Path) -> list:
    rows = []
    with csv_path.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            result = classify(row["raw_requirement"])
            result["id"] = row["id"]
            result["raw_requirement"] = row["raw_requirement"]
            rows.append(result)
    return rows


def main() -> None:
    parser = argparse.ArgumentParser(description="解析客户需求并归类场景")
    parser.add_argument("--text", help="直接传入一段客户诉求文本")
    parser.add_argument("--csv", default=str(DEFAULT_CSV), help="CSV 文件路径")
    args = parser.parse_args()

    if args.text:
        output = classify(args.text)
        output["raw_requirement"] = args.text
    else:
        output = parse_csv(Path(args.csv))

    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
