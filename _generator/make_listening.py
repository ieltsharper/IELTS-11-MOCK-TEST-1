"""Writes data/listening.json (the questions only: the answer key is in the portal, never in this site).

Run:  python -X utf8 -I _generator/make_listening.py
Sources: Actual Test Vol 7 Test 6 (Parts 1-2) and Actual Test Vol 6 Test 4 (Parts 3-4).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

p1 = {
    "n": 1, "title": "Part 1", "audio": "audio/part1.mp3",
    "groups": [{
        "type": "notes", "from": 1, "to": 10, "head": "Questions 1–10",
        "instr": ["Complete the table below.", "Write **NO MORE THAN THREE WORDS AND/OR A NUMBER** for each answer."],
        "lines": [
            {"k": "title", "t": "Pearson’s Estate Agency: Registration Form for House Purchase"},
            {"k": "b", "t": "Example: area where property required: Huddersfield"},
            {"k": "h", "t": "Personal details"},
            {"k": "b", "t": "Name: Mary King"},
            {"k": "b", "t": "Address: 1 [[1]] Avenue, Barnsley"},
            {"k": "b", "t": "Postcode: [[2]]"},
            {"k": "b", "t": "Phone no.: [[3]] (between 8.00 am and 3.30 pm)"},
            {"k": "h", "t": "Details of property wanted"},
            {"k": "b", "t": "Type: house ([[4]] style)"},
            {"k": "b", "t": "Size: minimum 3 bedrooms"},
            {"k": "h", "t": "Other requirement(s)"},
            {"k": "b", "t": "Inside: must have [[5]]"},
            {"k": "b", "t": "Outside: must have a [[6]]"},
            {"k": "b", "t": "Location: in a [[7]]"},
            {"k": "h", "t": "Purchase details"},
            {"k": "b", "t": "Maximum price: £ [[8]]"},
            {"k": "b", "t": "Finances: bank loan already approved"},
            {"k": "b", "t": "Bank: York Bank"},
            {"k": "b", "t": "Branch location: [[9]]"},
            {"k": "h", "t": "Other information"},
            {"k": "b", "t": "Customer will [[10]] the house details"},
        ],
    }],
}

p2 = {
    "n": 2, "title": "Part 2", "audio": "audio/part2.mp3",
    "groups": [
        {
            "type": "mcq", "from": 11, "to": 14, "head": "Questions 11–14",
            "instr": ["Choose the correct answer."],
            "title": "Starting work at Hollies supermarket",
            "items": [
                {"n": 11, "q": "The supervisor starts her talk by explaining that employees have to",
                 "options": {"A": "be aware of the importance of teamwork.", "B": "be flexible in terms of their availability.", "C": "be capable of lifting heavy loads."}},
                {"n": 12, "q": "The supervisor says that when the supermarket is very busy, employees must",
                 "options": {"A": "decide for themselves what needs doing.", "B": "postpone their scheduled break.", "C": "report minor accidents quickly."}},
                {"n": 13, "q": "The supervisor explains that when employees have a positive attitude, it",
                 "options": {"A": "helps everyone in the supermarket to relax.", "B": "encourages customers to spend more.", "C": "improves work effectiveness."}},
                {"n": 14, "q": "The supervisor says it is essential to stay calm when a customer",
                 "options": {"A": "reports an employee to the manager.", "B": "delays other shoppers.", "C": "refuses to wait their turn."}},
            ],
        },
        {
            "type": "select", "from": 15, "to": 20, "head": "Questions 15–20",
            "instr": ["Label the plan below.", "Choose the correct letter, **A–J**, next to Questions 15–20."],
            "img": "assets/plan-q15-20.png", "imgAlt": "Plan of Hollies supermarket with the places marked A to J",
            "letters": list("ABCDEFGHIJ"),
            "items": [
                {"n": 15, "t": "Staff entrance"}, {"n": 16, "t": "Manager’s office"}, {"n": 17, "t": "Storage and unpacking"},
                {"n": 18, "t": "Kitchen"}, {"n": 19, "t": "Cleaning equipment"}, {"n": 20, "t": "Staff relaxation area"},
            ],
        },
    ],
}

p3 = {
    "n": 3, "title": "Part 3", "audio": "audio/part3.mp3",
    "groups": [
        {
            "type": "mcq", "from": 21, "to": 24, "head": "Questions 21–24",
            "instr": ["Choose the correct letter, **A, B or C**."],
            "title": "Buildings made of plastic",
            "items": [
                {"n": 21, "q": "Why did buildings made of plastic fail to please the public in the 1960s?",
                 "options": {"A": "People didn’t think they were good for the environment.", "B": "People didn’t want to live in them.", "C": "People didn’t find them visually appealing."}},
                {"n": 22, "q": "In the 1960s and 1970s, engineers were unable to overcome the problem of",
                 "options": {"A": "damage caused in the production process.", "B": "the effects of light and water.", "C": "the potential danger of wind."}},
                {"n": 23, "q": "Luke and Millie agree to try to get more information about present-day plastics from",
                 "options": {"A": "journals.", "B": "a PhD student.", "C": "websites."}},
                {"n": 24, "q": "What do Luke and Millie agree about the article by Peterson?",
                 "options": {"A": "It provided useful examples.", "B": "It was easy to understand.", "C": "It was a good introduction to the topic."}},
            ],
        },
        {
            "type": "box", "from": 25, "to": 30, "head": "Questions 25–30",
            "instr": ["What description applies to each of the following structures?", "Choose **SIX** answers from the box and write the correct letter, **A–G**, next to Questions 25–30."],
            "boxTitle": "Descriptions",
            "options": {"A": "easy to transport", "B": "not much room inside", "C": "made from recycled materials", "D": "designed to promote technology",
                        "E": "never actually built", "F": "easy to keep clean", "G": "very strong construction"},
            "items": [
                {"n": 25, "t": "the ‘house of the future’ (1957)"}, {"n": 26, "t": "the ‘wonderhouse’ (1964)"},
                {"n": 27, "t": "spaceship houses (1968–78)"}, {"n": 28, "t": "foam houses (1979–83)"},
                {"n": 29, "t": "plastic exhibition hall"}, {"n": 30, "t": "New Zealand house"},
            ],
        },
    ],
}

p4 = {
    "n": 4, "title": "Part 4", "audio": "audio/part4.mp3",
    "groups": [{
        "type": "notes", "from": 31, "to": 40, "head": "Questions 31–40",
        "instr": ["Complete the notes below.", "Write **ONE WORD ONLY** for each answer."],
        "lines": [
            {"k": "title", "t": "Calotype photography in Britain and France"},
            {"k": "h", "t": "From Daguerreotype to Calotype"},
            {"k": "b", "t": "Daguerreotype was the first commercial photographic process"},
            {"k": "b", "t": "Daguerreotype had a problem: the use of copper made it [[31]]"},
            {"k": "b", "t": "William Talbot began looking for an alternative approach in the 1840s."},
            {"k": "b", "t": "Talbot was not originally a photographer but an artist who specialised in [[32]]"},
            {"k": "b", "t": "Talbot used paper instead of copper."},
            {"k": "b", "t": "These calotype photographs were more [[33]] because they weren’t so sharp."},
            {"k": "h", "t": "French Calotype"},
            {"k": "b", "t": "In 1851, the first society for photographers was created"},
            {"k": "b", "t": "Gustave Le Gray became fascinated by calotype photography."},
            {"k": "b", "t": "He carried out experiments and produced the first [[34]] using a camera."},
            {"k": "b", "t": "He developed equipment that was easier to use outside the [[35]]"},
            {"k": "b", "t": "Calotype became famous because Le Gray produced [[36]] about it"},
            {"k": "b", "t": "People thought photography was more reliable than drawing."},
            {"k": "b", "t": "It was used to record the work done on old [[37]]"},
            {"k": "b", "t": "Photography was not ‘art’, according to [[38]]"},
            {"k": "h", "t": "Summary"},
            {"k": "b", "t": "Photography was thought of as a [[39]], so reflected the culture of the 1850s"},
            {"k": "b", "t": "The use of new materials, particularly [[40]], led to new techniques."},
        ],
    }],
}

out = {"parts": [p1, p2, p3, p4]}
(ROOT / "data").mkdir(exist_ok=True)
(ROOT / "data" / "listening.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
print("listening.json", sum(len(g.get("items", [])) or (g["to"] - g["from"] + 1) for p in out["parts"] for g in p["groups"]))
