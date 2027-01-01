# T3 Arabic

This project is unofficial and not affiliated with T3 Tools, Inc.

المشروع ذا مو رسمي، وما له علاقة بشركة T3 Tools, Inc.

T3 Arabic يحط واجهة عربية فوق T3 Code Nightly الرسمي على الكمبيوتر، كواجهة مخصّصة (custom frontend). التطبيق الرسمي يبقى مثبّت زي ما هو، والإضافة ما تعيد بناءه ولا تستبدله.

T3 Arabic adds the existing Arabic desktop UI to official T3 Code Nightly as a custom frontend. Official T3 Code stays installed. The add-on does not rebuild or replace the T3 Code app.

## المتطلبات / Requirements

- نسخة T3 Code الرسمية من قناة Nightly
- Official T3 Code desktop, Nightly channel
- macOS أو Windows
- macOS or Windows

لازم نسخة الواجهة تكون مطابقة لإصدار Nightly اللي عندك، فإذا تحدّث T3 Code حدّث الإضافة بعد.

The frontend build must match the installed Nightly version. After T3 Code updates, update this add-on as well.

كل إصدار Nightly له حزمة خاصة فيه، واسمها `t3-v<version>`.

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

المثبّت يحط مجلد الواجهة وأمر `t3-arabic` بس. ما يغيّر الواجهة ولا الثيم ولا اللغة، وما يلمس `~/.t3/userdata`.

The installer writes only the frontend folder and the `t3-arabic` command. It does not switch the frontend, theme, or language, and it does not write `~/.t3/userdata`.

لو ما فيه حزمة تطابق إصدار Nightly اللي عندك، التثبيت يوقف وما ينزّل لك واجهة قديمة.

If no matching archive exists for the installed Nightly, install fails and an older frontend is not published.

## التفعيل / Enable

احفظ مسوداتك قبل، لأن النافذة بتعيد التحميل.

Save drafts first. The window reloads.

1. افتح T3 Code الرسمي. على Windows اضغط Alt عشان تطلع القائمة.
2. اختر **View → Use Custom Frontend…**
3. الصق مسار المجلد اللي طلع لك بعد التثبيت
4. اختر **Trust and Use**
5. افتح الإعدادات واختر **العربية**

1. Open official T3 Code. On Windows, press Alt to show the menu.
2. Choose **View → Use Custom Frontend…**
3. Paste the printed folder path
4. Choose **Trust and Use**
5. Open Settings and choose **العربية**

macOS folder: `~/.t3/frontends/t3-arabic`

Windows folder: `%USERPROFILE%\.t3\frontends\t3-arabic`

## الرجوع للواجهة الرسمية / Restore

**View → Restore Bundled Frontend**

بعدها تقدر تشيل الإضافة:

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

أمر الإزالة ما يشتغل وT3 Code للحين على الواجهة العربية، فرجّع الواجهة الرسمية أول.

Uninstall refuses while T3 Code is still showing the Arabic frontend. Restore the official frontend first.

## الحدود / Limits

- كل اللي داخل النافذة يصير عربي، حتى الإعدادات. أما قوائم النظام وأيقونة شريط النظام ونوافذ التحديث فتبقى بلغة التطبيق الرسمي.
- In-window UI can be Arabic, including Settings. Native menus, tray, and updater dialogs stay in the official app language.
- الجوال و`app.t3.codes` وواجهة المتصفح الرسمية ما تشملها الإضافة.
- Mobile, `app.t3.codes`, and the official browser UI are out of scope.
- Linux ما يشمله الإصدار ذا.
- Linux is out of scope for this version.
- الطريق الرسمي لدمج العربي في T3 Code للحين هو [pingdotgg/t3code#60434](https://github.com/pingdotgg/t3code/pull/60434).
- Official merge path remains [pingdotgg/t3code#60434](https://github.com/pingdotgg/t3code/pull/60434).

الواجهة المخصّصة تشتغل بصلاحيات كاملة على جهازك، فلا تستخدم إلا حزمة تثق فيها. وشوف [حدود مسؤولية T3 Tools](https://t3.codes/terms-of-service#liability).

A custom frontend runs with desktop permissions. Use only a build you trust. See [T3 Tools’ liability limits](https://t3.codes/terms-of-service#liability).

## البناء من المصدر / Build from source

```sh
node bin/build.mjs package
T3_ARABIC_ARCHIVE="$PWD/.state/t3-arabic.tar.gz" sh install.sh
```
