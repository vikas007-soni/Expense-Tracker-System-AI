import re

class MessagesUtil:
    def isBankSms(self, message):
        words_to_search = ["spent", "bank", "card", "upi", "credited", "debited", "paid", r"rs\s*\d+", r"inr\s*\d+"]
        pattern = r'(?:' + '|'.join(words_to_search) + r')'
        return bool(re.search(pattern, message, flags=re.IGNORECASE))