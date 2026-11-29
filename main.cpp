//  Lost & Found Campus Hub
//  main.cpp  — Single-file C++ OOP backend
//
//  OOP Concepts: Classes, Inheritance, Encapsulation,
//                Constructors, Polymorphism, Vectors, File I/O

#include <iostream>
#include <fstream>
#include <sstream>
#include <vector>
#include <string>
#include <algorithm>
#include <cctype>
#include <limits>
using namespace std;

//  BASE CLASS: Item
class Item {
protected:
    int    id;
    string category;      // phone, bag, keys, wallet, book, other
    string location;      // canteen, library, block-A, lab, parking
    string date;
    string description;
    string reporterName;
    string contact;

public:
    Item(int id, const string& cat, const string& loc,
         const string& date, const string& desc,
         const string& name, const string& contact)
        : id(id), category(cat), location(loc), date(date),
          description(desc), reporterName(name), contact(contact) {}

    virtual ~Item() {}

    int    getId()           const { return id; }
    string getCategory()     const { return category; }
    string getLocation()     const { return location; }
    string getDate()         const { return date; }
    string getDescription()  const { return description; }
    string getReporterName() const { return reporterName; }
    string getContact()      const { return contact; }

    virtual string getType()       const = 0;
    virtual string getStatusText() const = 0;

    virtual void display() const {
        cout << "  ID         : " << id          << "\n"
             << "  Category   : " << category    << "\n"
             << "  Location   : " << location    << "\n"
             << "  Date       : " << date        << "\n"
             << "  Description: " << description << "\n"
             << "  Reporter   : " << reporterName<< "\n"
             << "  Contact    : " << contact     << "\n";
    }
};

//  DERIVED CLASS: LostItem (Inheritance)
class LostItem : public Item {
private:
    bool isRecovered;

public:
    LostItem(int id, const string& cat, const string& loc,
             const string& date, const string& desc,
             const string& name, const string& contact)
        : Item(id, cat, loc, date, desc, name, contact),
          isRecovered(false) {}

    string getType()       const override { return "LOST"; }
    string getStatusText() const override {
        return isRecovered ? "Recovered" : "Still Missing";
    }

    bool getIsRecovered()     const { return isRecovered; }
    void setIsRecovered(bool v)     { isRecovered = v; }

    void display() const override {
        Item::display();
        cout << "  Status     : " << getStatusText() << "\n";
    }
};

//  DERIVED CLASS: FoundItem (Inheritance)
class FoundItem : public Item {
private:
    bool isHandedToAdmin;
    bool isReturned;

public:
    FoundItem(int id, const string& cat, const string& loc,
              const string& date, const string& desc,
              const string& name, const string& contact)
        : Item(id, cat, loc, date, desc, name, contact),
          isHandedToAdmin(false), isReturned(false) {}

    string getType()       const override { return "FOUND"; }
    string getStatusText() const override {
        if (isReturned)      return "Returned";
        if (isHandedToAdmin) return "With Admin";
        return "Available";
    }

    bool getIsHandedToAdmin() const { return isHandedToAdmin; }
    bool getIsReturned()      const { return isReturned; }
    void setIsHandedToAdmin(bool v) { isHandedToAdmin = v; }
    void setIsReturned(bool v)      { isReturned = v; }

    void display() const override {
        Item::display();
        cout << "  Status     : " << getStatusText() << "\n";
    }
};

//  MATCH RESULT STRUCT
struct MatchResult {
    int    lostId;
    int    foundId;
    string strength;   // "Strong" or "Possible"
};

//  CONTROLLER CLASS: LostFoundSystem
class LostFoundSystem {
private:
    vector<LostItem>  lostItems;
    vector<FoundItem> foundItems;
    int               nextId;

    string toLower(const string& s) const {
        string r = s;
        for (char& c : r) c = (char)tolower((unsigned char)c);
        return r;
    }

    string jsEscape(const string& s) const {
        string r;
        for (char c : s) {
            if (c == '\'') r += "\\'";
            else if (c == '\\') r += "\\\\";
            else if (c == '\n') r += " ";
            else if (c == '\r') continue;
            else r += c;
        }
        return r;
    }

    string prompt(const string& label) const {
        string val;
        while (true) {
            cout << "  " << label << ": ";
            getline(cin, val);
            if (!val.empty()) break;
            cout << "  [!] Cannot be empty.\n";
        }
        return val;
    }

public:
    LostFoundSystem() : nextId(1) {}

    // ---- CRUD ----
    void addLostItem() {
        cout << "\n  -- Report Lost Item --\n";
        string cat  = prompt("Category  (phone/bag/keys/wallet/book/other)");
        string loc  = prompt("Location  (canteen/library/block-A/block-B/lab/parking)");
        string date = prompt("Date Lost (DD/MM/YYYY)");
        string desc = prompt("Description");
        string name = prompt("Your Name");
        string cont = prompt("Your Contact (phone/email)");

        int assignedId = nextId++;
        lostItems.emplace_back(assignedId, cat, loc, date, desc, name, cont);
        cout << "\n  [OK] Lost item saved. ID = " << assignedId << "\n";

        // Save immediately to local data.txt and update data.js
        saveToFile();
        writeDataJS();
    }

    void addFoundItem() {
        cout << "\n  -- Report Found Item --\n";
        string cat  = prompt("Category  (phone/bag/keys/wallet/book/other)");
        string loc  = prompt("Location  (canteen/library/block-A/block-B/lab/parking)");
        string date = prompt("Date Found (DD/MM/YYYY)");
        string desc = prompt("Description");
        string name = prompt("Your Name");
        string cont = prompt("Your Contact (phone/email)");

        int assignedId = nextId++;
        foundItems.emplace_back(assignedId, cat, loc, date, desc, name, cont);
        cout << "\n  [OK] Found item saved. ID = " << assignedId << "\n";

        // Save immediately to local data.txt and update data.js
        saveToFile();
        writeDataJS();
    }

    // ---- MATCHING LOGIC (Unique Feature) ----
    vector<MatchResult> findMatches() const {
        vector<MatchResult> results;

        for (const LostItem& l : lostItems) {
            if (l.getIsRecovered()) continue;

            for (const FoundItem& f : foundItems) {
                if (f.getIsReturned()) continue;

                bool catMatch = (toLower(l.getCategory()) == toLower(f.getCategory()));
                bool locMatch = (toLower(l.getLocation())  == toLower(f.getLocation()));

                if (catMatch && locMatch)
                    results.push_back({ l.getId(), f.getId(), "Strong" });
                else if (catMatch)
                    results.push_back({ l.getId(), f.getId(), "Possible" });
            }
        }
        sort(results.begin(), results.end(), [](const MatchResult& a, const MatchResult& b) {
            return a.strength > b.strength;
        });
        return results;
    }

    // ---- MARK AS RETURNED ----
    void markAsReturned() {
        cout << "\n  Enter ID of Found Item to mark returned: ";
        int id; cin >> id; cin.ignore(numeric_limits<streamsize>::max(), '\n');

        bool found = false;
        for (FoundItem& fi : foundItems) {
            if (fi.getId() == id) {
                fi.setIsReturned(true);
                fi.setIsHandedToAdmin(true);
                cout << "  [OK] Found Item #" << id << " marked as returned.\n";

                // Auto-mark matching lost items
                for (LostItem& li : lostItems) {
                    if (!li.getIsRecovered() &&
                        toLower(li.getCategory()) == toLower(fi.getCategory()) &&
                        toLower(li.getLocation())  == toLower(fi.getLocation())) {
                        li.setIsRecovered(true);
                        cout << "  [OK] Lost Item #" << li.getId() << " auto-marked as RECOVERED.\n";
                    }
                }
                found = true;
                break;
            }
        }
        if (!found) {
            for (LostItem& li : lostItems) {
                if (li.getId() == id) {
                    li.setIsRecovered(true);
                    cout << "  [OK] Lost Item #" << id << " marked as recovered.\n";
                    found = true; break;
                }
            }
        }
        if (!found) cout << "  [!] No item with ID " << id << ".\n";

        saveToFile();
        writeDataJS();
    }

    // ---- PERSISTENCE TO DISK (data.txt) ----
    void saveToFile() const {
        ofstream f("data.txt");
        if (!f) return;
        for (const LostItem& li : lostItems)
            f << "LOST|" << li.getId() << "|" << li.getCategory() << "|"
              << li.getLocation() << "|" << li.getDate() << "|"
              << li.getDescription() << "|" << li.getReporterName() << "|"
              << li.getContact() << "|" << (li.getIsRecovered() ? "1" : "0") << "\n";
        for (const FoundItem& fi : foundItems)
            f << "FOUND|" << fi.getId() << "|" << fi.getCategory() << "|"
              << fi.getLocation() << "|" << fi.getDate() << "|"
              << fi.getDescription() << "|" << fi.getReporterName() << "|"
              << fi.getContact() << "|" << (fi.getIsHandedToAdmin() ? "1" : "0") << "|"
              << (fi.getIsReturned() ? "1" : "0") << "\n";
        f.close();
    }

    void loadFromFile() {
        ifstream f("data.txt");
        if (!f) return;
        lostItems.clear(); foundItems.clear(); nextId = 1;
        string line;
        while (getline(f, line)) {
            if (line.empty()) continue;
            istringstream ss(line);
            vector<string> p;
            string tok;
            while (getline(ss, tok, '|')) p.push_back(tok);

            if (p[0] == "LOST" && p.size() >= 9) {
                int id = stoi(p[1]);
                LostItem li(id, p[2], p[3], p[4], p[5], p[6], p[7]);
                li.setIsRecovered(p[8] == "1");
                lostItems.push_back(li);
                if (id >= nextId) nextId = id + 1;
            } else if (p[0] == "FOUND" && p.size() >= 10) {
                int id = stoi(p[1]);
                FoundItem fi(id, p[2], p[3], p[4], p[5], p[6], p[7]);
                fi.setIsHandedToAdmin(p[8] == "1");
                fi.setIsReturned(p[9] == "1");
                foundItems.push_back(fi);
                if (id >= nextId) nextId = id + 1;
            }
        }
        f.close();
        writeDataJS();
    }


    //  EXPORT TO UI: writeDataJS()

    void writeDataJS() const {
        system("if not exist frontend mkdir frontend");

        ofstream file("frontend\\data.js");
        if (!file.is_open()) return;

        file << "// Auto-generated by C++ Lost & Found Campus Hub\n";
        file << "// Synchronized with local data.txt\n\n";

        // --- lostItems ---
        file << "const lostItems = [\n";
        for (const LostItem& li : lostItems) {
            file << "  {\n"
                 << "    id: "          << li.getId()                        << ",\n"
                 << "    category: '"   << jsEscape(li.getCategory())        << "',\n"
                 << "    location: '"   << jsEscape(li.getLocation())        << "',\n"
                 << "    date: '"       << jsEscape(li.getDate())            << "',\n"
                 << "    description: '"<< jsEscape(li.getDescription())     << "',\n"
                 << "    reporter: '"   << jsEscape(li.getReporterName())    << "',\n"
                 << "    contact: '"    << jsEscape(li.getContact())         << "',\n"
                 << "    isRecovered: " << (li.getIsRecovered() ? "true" : "false") << "\n"
                 << "  },\n";
        }
        file << "];\n\n";

        // --- foundItems ---
        file << "const foundItems = [\n";
        for (const FoundItem& fi : foundItems) {
            file << "  {\n"
                 << "    id: "             << fi.getId()                           << ",\n"
                 << "    category: '"      << jsEscape(fi.getCategory())           << "',\n"
                 << "    location: '"      << jsEscape(fi.getLocation())           << "',\n"
                 << "    date: '"          << jsEscape(fi.getDate())               << "',\n"
                 << "    description: '"   << jsEscape(fi.getDescription())        << "',\n"
                 << "    reporter: '"      << jsEscape(fi.getReporterName())       << "',\n"
                 << "    contact: '"       << jsEscape(fi.getContact())            << "',\n"
                 << "    isHandedToAdmin: "<< (fi.getIsHandedToAdmin() ? "true" : "false") << ",\n"
                 << "    isReturned: "     << (fi.getIsReturned()      ? "true" : "false") << "\n"
                 << "  },\n";
        }
        file << "];\n\n";

        // --- Stats ---
        int recovered = 0; for (const LostItem& li  : lostItems)  if (li.getIsRecovered()) recovered++;
        int returned  = 0; for (const FoundItem& fi : foundItems)  if (fi.getIsReturned())  returned++;
        auto matches  = findMatches();

        file << "const stats = {\n"
             << "  totalLost:   " << lostItems.size()  << ",\n"
             << "  totalFound:  " << foundItems.size() << ",\n"
             << "  recovered:   " << recovered         << ",\n"
             << "  returned:    " << returned          << ",\n"
             << "  matchCount:  " << matches.size()    << "\n"
             << "};\n\n";

        // --- Matches ---
        file << "const matches = [\n";
        for (const MatchResult& m : matches) {
            const LostItem*  lp = nullptr;
            const FoundItem* fp = nullptr;
            for (const LostItem&  li : lostItems)  if (li.getId() == m.lostId)  lp = &li;
            for (const FoundItem& fi : foundItems)  if (fi.getId() == m.foundId) fp = &fi;
            if (!lp || !fp) continue;

            file << "  {\n"
                 << "    strength: '"      << m.strength                         << "',\n"
                 << "    lostId: "         << m.lostId                           << ",\n"
                 << "    foundId: "        << m.foundId                          << ",\n"
                 << "    category: '"      << jsEscape(lp->getCategory())        << "',\n"
                 << "    lostLocation: '"  << jsEscape(lp->getLocation())        << "',\n"
                 << "    foundLocation: '" << jsEscape(fp->getLocation())        << "',\n"
                 << "    lostReporter: '"  << jsEscape(lp->getReporterName())    << "',\n"
                 << "    foundReporter: '" << jsEscape(fp->getReporterName())    << "',\n"
                 << "    lostContact: '"   << jsEscape(lp->getContact())         << "',\n"
                 << "    foundContact: '"  << jsEscape(fp->getContact())         << "',\n"
                 << "    lostDesc: '"      << jsEscape(lp->getDescription())     << "',\n"
                 << "    foundDesc: '"     << jsEscape(fp->getDescription())     << "',\n"
                 << "    lostDate: '"      << jsEscape(lp->getDate())            << "',\n"
                 << "    foundDate: '"     << jsEscape(fp->getDate())            << "'\n"
                 << "  },\n";
        }
        file << "];\n";

        file.close();
    }

    void openBrowser() const {
        writeDataJS();
        cout << "  Opening dashboard in browser...\n";
        system("start frontend\\index.html");
    }

    bool isEmpty() const { return lostItems.empty() && foundItems.empty(); }
};

//  Helpers
void clearScreen() { system("cls"); }
void pause() {
    cout << "\n  Press Enter to continue...";
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
}

void drawMenu() {
    cout << "\n";
    cout << "  +--------------------------------------+\n";
    cout << "  |     Lost & Found Campus Hub          |\n";
    cout << "  |     University C++ OOP Project       |\n";
    cout << "  +--------------------------------------+\n";
    cout << "  |  1.  Report Lost Item                |\n";
    cout << "  |  2.  Report Found Item               |\n";
    cout << "  |  3.  View Matches          [browser] |\n";
    cout << "  |  4.  View Lost Items       [browser] |\n";
    cout << "  |  5.  View Found Items      [browser] |\n";
    cout << "  |  6.  Mark Item as Returned           |\n";
    cout << "  |  7.  Admin Dashboard       [browser] |\n";
    cout << "  |  0.  Save & Exit                     |\n";
    cout << "  +--------------------------------------+\n";
    cout << "  Choice: ";
}

//  MAIN
int main() {
    LostFoundSystem sys;
    sys.loadFromFile();   // Loads data.txt on boot

    int choice = -1;
    while (choice != 0) {
        clearScreen();
        drawMenu();

        if (!(cin >> choice)) {
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            choice = -1;
            continue;
        }
        cin.ignore(numeric_limits<streamsize>::max(), '\n');

        switch (choice) {
            case 1: sys.addLostItem();   pause(); break;
            case 2: sys.addFoundItem();  pause(); break;
            case 3: sys.openBrowser();   pause(); break;
            case 4: sys.openBrowser();   pause(); break;
            case 5: sys.openBrowser();   pause(); break;
            case 6: sys.markAsReturned(); pause(); break;
            case 7: sys.openBrowser();   pause(); break;
            case 0:
                sys.saveToFile();
                cout << "\n  [OK] Data saved to data.txt.\n";
                cout << "  Goodbye!\n\n";
                break;
            default:
                cout << "  [!] Invalid choice. Enter 0-7.\n";
                pause();
        }
    }
    return 0;
}
