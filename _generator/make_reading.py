"""Writes data/reading.json: the three passages and 41 questions of IELTS 11 | MOCK TEST 1.

Passages and questions were copied by hand from the teacher's realieltsexams.com account
(Voynich = Vol 4 Test 5 P3, Plants = Vol 9 Test 11 P2, Apes = Vol 10 Test 1 P3). The passage texts come from
_scratch/mock1/raw.json, which is NOT part of this repo; pass its path as the first argument.

Run:  python -X utf8 -I _generator/make_reading.py <raw.json>
The answer key is NOT here: it lives on the portal's server (apps-script/src/mockBank.ts).
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
raw = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))


def text(s):
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def paragraphs(name):
    ps = [text(p) for p in re.findall(r"<p[^>]*>(.*?)</p>", raw[name]["pass"], re.S)]
    return [p for p in ps if p]


# Obvious typing slips in the source text.
FIXES = [
    ("likesome", "like some"),
    ("Dr Gabriel Landin of", "Dr Gabriel Landini of"),
    ("grille issued to pick", "grille used to pick"),
    ("Girolamo Cardano in 1150", "Girolamo Cardano in 1550"),
    ("an idea. Many", "an idea. Many"),
]


def fix(s):
    for a, b in FIXES:
        s = s.replace(a, b)
    return s


def passage(n, name, letters, has_sub):
    ps = paragraphs(name)
    title = ps[0]
    sub = ps[1] if has_sub else ""
    body = ps[2 if has_sub else 1:]
    paras = [{"l": letters[i] if letters else "", "t": fix(t)} for i, t in enumerate(body)]
    return {"n": n, "title": title, "sub": sub, "paras": paras}


V = "[VOL 4] IELTS Reading Test 5"
P = "[VOL 9] IELTS Reading Test 11"
A = "[VOL 10] IELTS Reading Test 1"

p1 = passage(1, V, None, False)
p2 = passage(2, P, "ABCDEF", True)
p3 = passage(3, A, None, True)
assert [len(p["paras"]) for p in (p1, p2, p3)] == [10, 6, 7], [len(p["paras"]) for p in (p1, p2, p3)]

TF_LEGEND = [
    ["TRUE", "if the statement agrees with the information"],
    ["FALSE", "if the statement contradicts the information"],
    ["NOT GIVEN", "if there is no information on this"],
]
YN_LEGEND = [
    ["YES", "if the statement agrees with the claims of the writer"],
    ["NO", "if the statement contradicts the claims of the writer"],
    ["NOT GIVEN", "if it is impossible to say what the writer thinks about this"],
]

p1["groups"] = [
    {"type": "tfng", "from": 1, "to": 4, "head": "Questions 1–4",
     "instr": ["Do the following statements agree with the information given in Reading Passage 1?"],
     "legend": TF_LEGEND,
     "items": [
         {"n": 1, "t": "It is uncertain when the Voynich manuscript was written."},
         {"n": 2, "t": "Wilfrid Voynich donated the manuscript to the Beinecke Library."},
         {"n": 3, "t": "Interest in the Voynich manuscript extends beyond that of academics and professional codebreakers."},
         {"n": 4, "t": "The text of the Voynich manuscript contains just under 70 symbols."},
     ]},
    {"type": "select", "from": 5, "to": 8, "head": "Questions 5–8",
     "instr": ["Use the information in the passage to match the people (listed **A–H**) with opinions or deeds below.",
               "Choose the correct letter, **A–H**.",
               "**NB** You may use any letter more than once."],
     "boxTitle": "List of People",
     "options": {"A": "Gordon Rugg", "B": "Roger Bacon", "C": "William Newbold", "D": "William Friedman",
                 "E": "Rob Churchill", "F": "Gabriel Landini", "G": "Ren Zandbergen", "H": "Girolamo Cardano"},
     "letters": list("ABCDEFGH"),
     "items": [
         {"n": 5, "t": "The number of times that some words occur make it unlikely that the manuscript is based on an authentic language."},
         {"n": 6, "t": "Unlike some other similar objects of fascination, people can gain direct access to the Voynich manuscript."},
         {"n": 7, "t": "The person who wrote the manuscript may not have been entirely sane."},
         {"n": 8, "t": "It is likely that the author of the manuscript is the same person as suggested by Wilfrid Voynich."},
     ]},
    {"type": "summary", "from": 9, "to": 13, "head": "Questions 9–13",
     "instr": ["Complete the sentences below.",
               "Choose **NO MORE THAN TWO WORDS AND/OR A NUMBER** from the passage for each answer."],
     "title": "",
     "text": ("William Newbold believed that the author of the Voynich manuscript had been able to look at cells through a [[9]]. "
              "Other researchers later demonstrated that there were flaws in his argument.\n"
              "William Friedman concluded that the manuscript was written in an artificial language that was based on [[10]]. "
              "He couldn’t find out the meaning of this language but he believed that the [[11]] would continue to bring advances in codebreaking.\n"
              "Dr Gabriel Landini used a system known as [[12]] in his research, and claims to have demonstrated the presence of genuine words.\n"
              "Dr Gordon Rugg’s system involved a grille, that made it possible to quickly select symbols that appeared in a [[13]]. "
              "Rugg’s conclusion was that the manuscript lacked genuine meaning.")},
    {"type": "mcq", "from": 14, "to": 14, "head": "Question 14",
     "instr": ["Choose the correct letter, **A, B, C or D**."],
     "items": [{"n": 14, "q": "The writer’s main aim in this passage is to",
                "options": {"A": "explain the meaning of the manuscript.",
                            "B": "determine the true identity of the manuscript’s author.",
                            "C": "describe the numerous attempts to decode the manuscript.",
                            "D": "identify which research into the manuscript has had the most media coverage."}}]},
]

HEADINGS = {
    "i": "Sending messages underground",
    "ii": "Potential advantages for farmers",
    "iii": "The widespread rejection of an idea",
    "iv": "One species accelerating growth in another",
    "v": "Some obstacles to plant communication",
    "vi": "Evidence leading to renewed belief in a theory",
    "vii": "New technologies which helped researchers",
    "viii": "A suggested benefit to the sender of plant communication",
}
p2["groups"] = [
    {"type": "select", "from": 15, "to": 20, "head": "Questions 15–20",
     "instr": ["Reading Passage 2 has six paragraphs, **A–F**.",
               "Choose the correct heading for each paragraph from the list of headings below.",
               "Write the correct number, **i–viii**."],
     "boxTitle": "List of Headings",
     "options": HEADINGS,
     "letters": list(HEADINGS),
     "items": [{"n": 15 + i, "t": "Paragraph " + "ABCDEF"[i]} for i in range(6)]},
    {"type": "summary", "from": 21, "to": 24, "head": "Questions 21–24",
     "instr": ["Complete the summary below.", "Choose **ONE WORD ONLY** from the passage for each answer."],
     "title": "Plant communication research in Israel and Scotland",
     "text": ("Plants may send messages via their [[21]] according to Ariel Novoplansky of Ben-Gurion University in Israel. "
              "In one study, Novoplansky’s team planted rows of garden peas, and created conditions like a [[22]] around the first plant in each row. "
              "The plants responded by closing the tiny holes on their leaf surfaces, known as pores. "
              "They then appeared to signal to other plants nearby, causing them to respond in a similar way.\n"
              "Research at the University of Aberdeen in Scotland, meanwhile, has focused on the networks of [[23]] which connect the plants beneath the soil. "
              "These structures, which extract sugars from the plants and supply them with phosphorus and nitrogen, also seem to play a key role in plant communication. "
              "Experiments involving broad bean plants and plant-eating insects called [[24]] have also produced some interesting results.")},
    {"type": "select", "from": 25, "to": 27, "head": "Questions 25–27",
     "instr": ["Look at the following statements (Questions 25–27) and the list of researchers below.",
               "Match each statement with the correct researcher, **A–E**."],
     "boxTitle": "List of Researchers",
     "options": {"A": "Richard Karban", "B": "Ariel Novoplansky", "C": "David Johnson", "D": "Monica Gagliano", "E": "Carel ten Cate"},
     "letters": list("ABCDE"),
     "items": [
         {"n": 25, "t": "It is likely that research into plant communication will one day help to improve our food supply."},
         {"n": 26, "t": "Plant communication could occur as a consequence of internal mechanisms intended to help a single plant."},
         {"n": 27, "t": "Attitudes towards plant communication have changed greatly in recent decades."},
     ]},
]

WORDS = {"A": "experience", "B": "well-being", "C": "knowledge", "D": "regulations", "E": "charities",
         "F": "research", "G": "dolphins", "H": "needs", "J": "species"}
p3["groups"] = [
    {"type": "summary", "from": 28, "to": 32, "head": "Questions 28–32",
     "instr": ["Complete the summary using the list of words, **A–J**, below.",
               "Write the correct letter, **A–J**."],
     "title": "",
     "boxTitle": "List of Words",
     "options": WORDS,
     "letters": list(WORDS),
     "text": ("Some people believe that the campaign to grant human rights to the great apes does not go far enough. "
              "They want it to include other [[28]] that are judged to demonstrate understanding. "
              "One country introduced [[29]] which went some way to protecting the apes. "
              "As a result, anyone who is interested in using apes for [[30]] must first obtain the official go-ahead from the state. "
              "They will have to prove that any advances gained do not come at the expense of the animal’s [[31]]. "
              "So researchers can now only work on projects that may lead to the acquisition of further [[32]] about the way apes function and interact.")},
    {"type": "mcq", "from": 33, "to": 37, "head": "Questions 33–37",
     "instr": ["Choose the correct letter, **A, B, C or D**."],
     "items": [
         {"n": 33, "q": "Why does Stumpe refer to ‘layman’s terms’?",
          "options": {"A": "to show that many people hold extreme views about animals.",
                      "B": "to suggest that campaigners are reluctant to criticise the law.",
                      "C": "to suggest that such inflated terminology is unnecessary.",
                      "D": "to argue that most people are not interested in protecting animals."}},
         {"n": 34, "q": "According to Singer, what is the root of the problem?",
          "options": {"A": "Levels of intelligence and awareness differ between species.",
                      "B": "People disagree on how intelligent animals like apes are.",
                      "C": "Moral principles are not easy for everyone to understand.",
                      "D": "Human beings want to see themselves as separate from animals."}},
         {"n": 35, "q": "If Francione’s current idea was implemented,",
          "options": {"A": "sentient animals could not be kept in cages.",
                      "B": "any form of large-scale agriculture would cease to exist.",
                      "C": "great apes would be granted all the same rights as humans.",
                      "D": "people could no longer offer shelter to an animal."}},
         {"n": 36, "q": "What is the writer’s attitude to Francione’s theory?",
          "options": {"A": "She is suspicious of the reasoning behind it.",
                      "B": "She is doubtful of its chances of being generally accepted.",
                      "C": "She is reassured by the impartial way it is expressed.",
                      "D": "She is pleased by its logical development."}},
         {"n": 37, "q": "How does de Waal change the perspective of the animal rights discussion?",
          "options": {"A": "He recommends focusing on the way people look after animals.",
                      "B": "He would give rights only to those animals with a moral sense.",
                      "C": "He says that society should learn to be responsible for all of humanity.",
                      "D": "He thinks that conservation of endangered species should come first."}},
     ]},
    {"type": "tfng", "from": 38, "to": 41, "head": "Questions 38–41",
     "instr": ["Do the following statements agree with the claims of the writer in Reading Passage 3?"],
     "labels": ["YES", "NO", "NOT GIVEN"],
     "legend": YN_LEGEND,
     "items": [
         {"n": 38, "t": "Particularly valuable animals in captivity are more likely to be protected by law."},
         {"n": 39, "t": "de Waal highlights the need to give human rights to higher order animals."},
         {"n": 40, "t": "If GAP beliefs were implemented in the wild, the survival rate of the larger apes would increase."},
         {"n": 41, "t": "If people in Western countries, for example, learned to consider apes’ needs, fewer apes would be captured for sale."},
     ]},
]

out = {"passages": [p1, p2, p3]}
(ROOT / "data").mkdir(exist_ok=True)
(ROOT / "data" / "reading.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
nums = sorted(it["n"] for p in out["passages"] for g in p["groups"] for it in (g.get("items") or []))
gaps = sorted(int(x) for p in out["passages"] for g in p["groups"] for x in re.findall(r"\[\[(\d+)\]\]", g.get("text", "")))
allq = sorted(set(nums + gaps))
assert allq == list(range(1, 42)), allq
print("passages", [len(p["paras"]) for p in out["passages"]], "questions", len(allq))
