
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int age;
    string course;

    cout << "===== STUDENT INFORMATION =====" << endl;

    cout << "Enter your name: ";
    getline(cin, name);

    cout << "Enter your age: ";
    cin >> age;

    cin.ignore();

    cout << "Enter your course: ";
    getline(cin, course);

    cout << "\n===== STUDENT PROFILE =====" << endl;
    cout << "Name: " << name << endl;
    cout << "Age: " << age << endl;
    cout << "Course: " << course << endl;

    cout << "\nThank you for using this program!" << endl;

    return 0;
}
