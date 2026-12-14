import unittest
import control as c


def sample(key="00001"):
    row = dict.fromkeys(c.FIELDS, "")
    row.update(id=key, title="Title"+key, scores=[5]*6, development_status="validated",
               validation_status="verified", source_url="https://example.org/"+key)
    return row


class QueueTests(unittest.TestCase):
    def test_priority(self):
        low = sample()
        low["scores"][0] = 0
        self.assertEqual(c.score(low), 75)
        self.assertEqual(c.rank([low, sample("00002")])[0]["id"], "00002")

    def test_duplicates(self):
        for field in ("id", "title", "source_url"):
            other = sample("00002")
            other[field] = sample()[field]
            with self.assertRaises(ValueError):
                c.rank([sample(), other])

    def test_gates(self):
        for change in (dict(scores=[6]*6), dict(validation_status="unknown"),
                       dict(development_status="published"), dict(source_url="")):
            with self.assertRaises(ValueError):
                c.rank([{**sample(), **change}])
