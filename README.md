# T3 Arabic

This project is unofficial and not affiliated with T3 Tools, Inc.

هذا المشروع غير رسمي وغير تابع لشركة T3 Tools, Inc.

T3 Arabic يضيف واجهة سطح المكتب العربية إلى T3 Code Nightly الرسمي كواجهة مخصّصة. يبقى التطبيق الرسمي مثبتًا، ولا يُعاد بناء T3 Code ولا يُستبدل.

T3 Arabic adds the existing Arabic desktop UI to official T3 Code Nightly as a custom frontend. Official T3 Code stays installed. The add-on does not rebuild or replace the T3 Code app.

## المتطلبات / Requirements

- تطبيق T3 Code الرسمي لقناة Nightly
- Official T3 Code desktop, Nightly channel
- macOS أو Windows
- macOS or Windows

يجب أن تطابق حزمة الواجهة إصدار Nightly المثبت. بعد تحديث T3 Code حدّث هذه الإضافة أيضًا.

The frontend build must match the installed Nightly version. After T3 Code updates, update this add-on as well.

كل إصدار Nightly يحتاج حزمة مطابقة باسم `t3-v<version>`.

Each Nightly version needs a matching release archive named `t3-v<version>`.

## التثبيت / Install

macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/uddx7/t3-arabic/main/install.sh | sh
```

Windows:

```powershell
irm https://raw.githubusercontent.com/uddx7/t3-arabic/main/install.ps1 | iex
```

المثبّت يكتب مجلد الواجهة وأمر `t3-arabic` فقط. لا يبدّل الواجهة ولا السمة ولا اللغة، ولا يكتب في `~/.t3/userdata`.

The installer writes only the frontend folder and the `t3-arabic` command. It does not switch the frontend, theme, or language, and it does not write `~/.t3/userdata`.

إذا لم توجد حزمة مطابقة لإصدار Nightly عندك، يفشل التثبيت ولن تُنشر واجهة قديمة.

If no matching archive exists for the installed Nightly, install fails and an older frontend is not published.

## التفعيل / Enable

احفظ المسودات أولًا. تُعاد تحميل النافذة.

Save drafts first. The window reloads.

1. افتح T3 Code الرسمي. على Windows اضغط Alt لإظهار القائمة.
2. اختر **View → Use Custom Frontend…**
3. الصق مسار المجلد المطبوع
4. اختر **Trust and Use**
5. افتح الإعدادات واختر **العربية**

1. Open official T3 Code. On Windows, press Alt to show the menu.
2. Choose **View → Use Custom Frontend…**
3. Paste the printed folder path
4. Choose **Trust and Use**
5. Open Settings and choose **العربية**

macOS folder: `~/.t3/frontends/t3-arabic`

Windows folder: `%USERPROFILE%\.t3\frontends\t3-arabic`

## الاستعادة / Restore

**View → Restore Bundled Frontend**

بعدها يمكن إزالة الإضافة:

Then the add-on can be removed:

```sh
t3-arabic uninstall
```

## الأوامر / Commands

```text
t3-arabic status
t3-arabic update
t3-arabic rollback
t3-arabic uninstall
```

يرفض أمر الإزالة العمل ما دام T3 Code يعرض الواجهة العربية. أعد الواجهة الرسمية أولًا.

Uninstall refuses while T3 Code is still showing the Arabic frontend. Restore the official frontend first.

## الحدود / Limits

- الواجهة داخل النافذة يمكن أن تكون عربية، بما فيها الإعدادات. تبقى القوائم الأصلية وصينية النظام ونوافذ التحديث بلغة التطبيق الرسمية.
- In-window UI can be Arabic, including Settings. Native menus, tray, and updater dialogs stay in the official app language.
- الجوال و`app.t3.codes` وواجهة المتصفح الرسمية خارج النطاق.
- Mobile, `app.t3.codes`, and the official browser UI are out of scope.
- Linux خارج نطاق هذا الإصدار.
- Linux is out of scope for this version.
- مسار الدمج الرسمي يبقى [pingdotgg/t3code#60434](https://github.com/pingdotgg/t3code/pull/60434).
- Official merge path remains [pingdotgg/t3code#60434](https://github.com/pingdotgg/t3code/pull/60434).

الواجهة المخصّصة تعمل بصلاحيات سطح المكتب. استخدم فقط حزمة تثق بها. راجع [حدود مسؤولية T3 Tools](https://t3.codes/terms-of-service#liability).

A custom frontend runs with desktop permissions. Use only a build you trust. See [T3 Tools’ liability limits](https://t3.codes/terms-of-service#liability).

## البناء من المصدر / Build from source

```sh
node bin/build.mjs package
T3_ARABIC_ARCHIVE="$PWD/.state/t3-arabic.tar.gz" sh install.sh
```
