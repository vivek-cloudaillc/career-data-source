import os
import re
import requests
from bs4 import BeautifulSoup

# Constants
URL = "https://www.bls.gov/oes/tables.htm"
SAVE_DIR = "data"
KEYWORDS = {
    "National": "National",
    "State": "State",
    "Metro": "Metropolitan and nonmetropolitan area"
}

# Use headers to avoid 'Access Denied'
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
}

# Ensure output directory exists
os.makedirs(SAVE_DIR, exist_ok=True)

# Fetch the page
response = requests.get(URL, headers=HEADERS)
soup = BeautifulSoup(response.content, "html.parser")

"""# DEBUG: print all h2 tags to verify we're getting actual content
print("=== DEBUG: All <h2> Tags ===")
for h2 in soup.find_all("h2"):
    print(f"Found h2: [{h2.text.strip()}]")"""

# Step 1: Dynamically find latest May 20XX section
target_h2 = None
latest_year = None

for h2 in soup.find_all("h2"):
    match = re.search(r"May\s+(20\d{2})", h2.text, re.IGNORECASE)
    if match:
        latest_year = match.group(1)
        target_h2 = h2
        print(f"✅ Found latest release: May {latest_year}")
        break

if not target_h2 or not latest_year:
    raise Exception("❌ Couldn't find any May 20XX section.")

# Step 2: Get the list (ul) under the header
data_list = target_h2.find_next_sibling("ul")
if not data_list:
    raise Exception("❌ Couldn't find <ul> after May section.")

# Step 3: Download matching XLSX files
for item in data_list.find_all("li"):
    for key, label in KEYWORDS.items():
        if label in item.text:
            xlsx_link = item.find("a", href=True, string="XLSX")
            if xlsx_link:
                file_url = xlsx_link["href"]
                if not file_url.startswith("http"):
                    file_url = "https://www.bls.gov" + file_url
                file_name = f"{key}_May_{latest_year}.xlsx"
                file_path = os.path.join(SAVE_DIR, file_name)

                print(f"⬇️ Downloading {label} data from: {file_url}")
                data = requests.get(file_url, headers=HEADERS)
                with open(file_path, "wb") as f:
                    f.write(data.content)
                print(f"✅ Saved to: {file_path}")
