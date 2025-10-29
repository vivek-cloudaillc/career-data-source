# 🔍 Career Data Integration Pipeline

This project is a Node.js-based ETL pipeline that integrates occupational data from [O\*NET Web Services](https://services.onetcenter.org/) and labor market statistics from the [Bureau of Labor Statistics (BLS)](https://www.bls.gov/) to generate structured career insights, program mappings, and detailed occupation datasets.

---

## 📁 Repository Structure

```
.
├── src/
│   ├── config/                     # API endpoints and file paths
│   └── DataAccessLayer/           # ONET API wrappers, Excel and FS helpers
├── resources/
│   ├── blsData/                   # Input Excel files from BLS
│   ├── careersLookupData/        # Clustered and categorized outputs
│   ├── detailsResourcesLookupData/ # ONET features like skills, tools
│   ├── generatedCareerData/      # Final JSON files per career
│   └── programs.json             # Input: academic programs
└── index.js                      # Main orchestrator script
```

---

## ⚙️ Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/career-data-pipeline.git
cd career-data-pipeline
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure ONET API Access

You must obtain an API key from [ONET Web Services](https://services.onetcenter.org/register/).  
Set the key in your ONET API wrapper (`DataAccessLayer/onet.js`) or as an environment variable.

---

## 🚀 Running the Pipeline

```bash
node index.js
```

This will:

1. Fetch ONET occupation data and BLS statistics.
2. Enrich and match careers to academic programs.
3. Generate detailed JSON outputs categorized by:
   - Skills, tasks, tools, education, etc.
   - Bright outlook, job families, STEM roles, etc.

---

## 📤 Output Files

All outputs are stored in the `resources/` directory:

| Folder | Description |
|--------|-------------|
| `generatedCareerData/` | One JSON file per occupation (`15-1250.json`, etc.) |
| `careersLookupData/` | Grouped datasets: Bright Outlook, STEM, Clusters, etc. |
| `detailsResourcesLookupData/` | Extracted ONET attributes like `skills.json`, `education.json`, etc. |

---

## 📥 Inputs

| File | Description |
|------|-------------|
| `resources/blsData/*.xlsx` | National, state-wide, and metro BLS datasets |
| `resources/programs.json` | List of academic programs (e.g., majors) |
| ONET API | Online source for occupations, resources, categories |

---

## 🧠 Features

- 🔗 Maps careers to academic programs based on keyword relevance
- 📊 Enriches careers with national and regional BLS data
- 🧰 Extracts ONET features: tasks, tools, skills, knowledge
- 📚 Categorizes occupations: Bright Outlook, STEM, Job Zones, etc.

---

## 🛠️ Dependencies

- Node.js (>=14.x)
- Axios
- XLSX / ExcelJS (for Excel parsing)
- File System module (`fs`)
- ONET Web Services (API access required)

---

## 📄 License

MIT License. See `LICENSE` file.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss the proposal.

---

## 📬 Contact

Built with 💡 by [Your Name or Org]  
📧 Email: yourname@example.com  
🌐 Website: [yourwebsite.com](https://yourwebsite.com)