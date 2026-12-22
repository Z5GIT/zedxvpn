package com.zedx.vpn

data class Country(val fa: String, val en: String, val num: Int)

/** Country code -> localized names and ISO numeric code. Names come from CLDR (via umpirsky/country-list). */
object Countries {
    val ALL: Map<String, Country> = mapOf(
        "AD" to Country("آندورا", "Andorra", 20),
        "AE" to Country("امارات متحدهٔ عربی", "United Arab Emirates", 784),
        "AF" to Country("افغانستان", "Afghanistan", 4),
        "AG" to Country("آنتیگوا و باربودا", "Antigua & Barbuda", 28),
        "AI" to Country("آنگویلا", "Anguilla", 660),
        "AL" to Country("آلبانی", "Albania", 8),
        "AM" to Country("ارمنستان", "Armenia", 51),
        "AO" to Country("آنگولا", "Angola", 24),
        "AQ" to Country("جنوبگان", "Antarctica", 10),
        "AR" to Country("آرژانتین", "Argentina", 32),
        "AS" to Country("ساموآی امریکا", "American Samoa", 16),
        "AT" to Country("اتریش", "Austria", 40),
        "AU" to Country("استرالیا", "Australia", 36),
        "AW" to Country("آروبا", "Aruba", 533),
        "AX" to Country("جزایر آلاند", "Åland Islands", 248),
        "AZ" to Country("جمهوری آذربایجان", "Azerbaijan", 31),
        "BA" to Country("بوسنی و هرزگوین", "Bosnia & Herzegovina", 70),
        "BB" to Country("باربادوس", "Barbados", 52),
        "BD" to Country("بنگلادش", "Bangladesh", 50),
        "BE" to Country("بلژیک", "Belgium", 56),
        "BF" to Country("بورکینافاسو", "Burkina Faso", 854),
        "BG" to Country("بلغارستان", "Bulgaria", 100),
        "BH" to Country("بحرین", "Bahrain", 48),
        "BI" to Country("بوروندی", "Burundi", 108),
        "BJ" to Country("بنین", "Benin", 204),
        "BL" to Country("سن بارتلمی", "St. Barthélemy", 652),
        "BM" to Country("برمودا", "Bermuda", 60),
        "BN" to Country("برونئی", "Brunei", 96),
        "BO" to Country("بولیوی", "Bolivia", 68),
        "BQ" to Country("جزایر کارائیب هلند", "Caribbean Netherlands", 535),
        "BR" to Country("برزیل", "Brazil", 76),
        "BS" to Country("باهاما", "Bahamas", 44),
        "BT" to Country("بوتان", "Bhutan", 64),
        "BV" to Country("جزیرهٔ بووه", "Bouvet Island", 74),
        "BW" to Country("بوتسوانا", "Botswana", 72),
        "BY" to Country("بلاروس", "Belarus", 112),
        "BZ" to Country("بلیز", "Belize", 84),
        "CA" to Country("کانادا", "Canada", 124),
        "CC" to Country("جزایر کوکوس", "Cocos (Keeling) Islands", 166),
        "CD" to Country("کنگو - کینشاسا", "Congo - Kinshasa", 180),
        "CF" to Country("جمهوری افریقای مرکزی", "Central African Republic", 140),
        "CG" to Country("کنگو - برازویل", "Congo - Brazzaville", 178),
        "CH" to Country("سوئیس", "Switzerland", 756),
        "CI" to Country("ساحل عاج", "Côte d’Ivoire", 384),
        "CK" to Country("جزایر کوک", "Cook Islands", 184),
        "CL" to Country("شیلی", "Chile", 152),
        "CM" to Country("کامرون", "Cameroon", 120),
        "CN" to Country("چین", "China", 156),
        "CO" to Country("کلمبیا", "Colombia", 170),
        "CR" to Country("کاستاریکا", "Costa Rica", 188),
        "CU" to Country("کوبا", "Cuba", 192),
        "CV" to Country("کیپ‌ورد", "Cape Verde", 132),
        "CW" to Country("کوراسائو", "Curaçao", 531),
        "CX" to Country("جزیرهٔ کریسمس", "Christmas Island", 162),
        "CY" to Country("قبرس", "Cyprus", 196),
        "CZ" to Country("چک", "Czechia", 203),
        "DE" to Country("آلمان", "Germany", 276),
        "DJ" to Country("جیبوتی", "Djibouti", 262),
        "DK" to Country("دانمارک", "Denmark", 208),
        "DM" to Country("دومینیکا", "Dominica", 212),
        "DO" to Country("جمهوری دومینیکن", "Dominican Republic", 214),
        "DZ" to Country("الجزایر", "Algeria", 12),
        "EC" to Country("اکوادور", "Ecuador", 218),
        "EE" to Country("استونی", "Estonia", 233),
        "EG" to Country("مصر", "Egypt", 818),
        "EH" to Country("صحرای غربی", "Western Sahara", 732),
        "ER" to Country("اریتره", "Eritrea", 232),
        "ES" to Country("اسپانیا", "Spain", 724),
        "ET" to Country("اتیوپی", "Ethiopia", 231),
        "FI" to Country("فنلاند", "Finland", 246),
        "FJ" to Country("فیجی", "Fiji", 242),
        "FK" to Country("جزایر فالکلند", "Falkland Islands", 238),
        "FM" to Country("میکرونزی", "Micronesia", 583),
        "FO" to Country("جزایر فارو", "Faroe Islands", 234),
        "FR" to Country("فرانسه", "France", 250),
        "GA" to Country("گابن", "Gabon", 266),
        "GB" to Country("بریتانیا", "United Kingdom", 826),
        "GD" to Country("گرنادا", "Grenada", 308),
        "GE" to Country("گرجستان", "Georgia", 268),
        "GF" to Country("گویان فرانسه", "French Guiana", 254),
        "GG" to Country("گرنزی", "Guernsey", 831),
        "GH" to Country("غنا", "Ghana", 288),
        "GI" to Country("جبل‌الطارق", "Gibraltar", 292),
        "GL" to Country("گرینلند", "Greenland", 304),
        "GM" to Country("گامبیا", "Gambia", 270),
        "GN" to Country("گینه", "Guinea", 324),
        "GP" to Country("گوادلوپ", "Guadeloupe", 312),
        "GQ" to Country("گینهٔ استوایی", "Equatorial Guinea", 226),
        "GR" to Country("یونان", "Greece", 300),
        "GS" to Country("جورجیای جنوبی و جزایر ساندویچ جنوبی", "South Georgia & South Sandwich Islands", 239),
        "GT" to Country("گواتمالا", "Guatemala", 320),
        "GU" to Country("گوام", "Guam", 316),
        "GW" to Country("گینهٔ بیسائو", "Guinea-Bissau", 624),
        "GY" to Country("گویان", "Guyana", 328),
        "HK" to Country("هنگ‌کنگ، منطقهٔ ویژهٔ اداری چین", "Hong Kong SAR China", 344),
        "HM" to Country("هرد و جزایر مک‌دونالد", "Heard & McDonald Islands", 334),
        "HN" to Country("هندوراس", "Honduras", 340),
        "HR" to Country("کرواسی", "Croatia", 191),
        "HT" to Country("هائیتی", "Haiti", 332),
        "HU" to Country("مجارستان", "Hungary", 348),
        "ID" to Country("اندونزی", "Indonesia", 360),
        "IE" to Country("ایرلند", "Ireland", 372),
        "IL" to Country("اسرائیل", "Israel", 376),
        "IM" to Country("جزیرهٔ من", "Isle of Man", 833),
        "IN" to Country("هند", "India", 356),
        "IO" to Country("قلمرو بریتانیا در اقیانوس هند", "British Indian Ocean Territory", 86),
        "IQ" to Country("عراق", "Iraq", 368),
        "IR" to Country("ایران", "Iran", 364),
        "IS" to Country("ایسلند", "Iceland", 352),
        "IT" to Country("ایتالیا", "Italy", 380),
        "JE" to Country("جرزی", "Jersey", 832),
        "JM" to Country("جامائیکا", "Jamaica", 388),
        "JO" to Country("اردن", "Jordan", 400),
        "JP" to Country("ژاپن", "Japan", 392),
        "KE" to Country("کنیا", "Kenya", 404),
        "KG" to Country("قرقیزستان", "Kyrgyzstan", 417),
        "KH" to Country("کامبوج", "Cambodia", 116),
        "KI" to Country("کیریباتی", "Kiribati", 296),
        "KM" to Country("کومور", "Comoros", 174),
        "KN" to Country("سنت کیتس و نویس", "St. Kitts & Nevis", 659),
        "KP" to Country("کرهٔ شمالی", "North Korea", 408),
        "KR" to Country("کرهٔ جنوبی", "South Korea", 410),
        "KW" to Country("کویت", "Kuwait", 414),
        "KY" to Country("جزایر کِیمن", "Cayman Islands", 136),
        "KZ" to Country("قزاقستان", "Kazakhstan", 398),
        "LA" to Country("لائوس", "Laos", 418),
        "LB" to Country("لبنان", "Lebanon", 422),
        "LC" to Country("سنت لوسیا", "St. Lucia", 662),
        "LI" to Country("لیختن‌اشتاین", "Liechtenstein", 438),
        "LK" to Country("سری‌لانکا", "Sri Lanka", 144),
        "LR" to Country("لیبریا", "Liberia", 430),
        "LS" to Country("لسوتو", "Lesotho", 426),
        "LT" to Country("لیتوانی", "Lithuania", 440),
        "LU" to Country("لوکزامبورگ", "Luxembourg", 442),
        "LV" to Country("لتونی", "Latvia", 428),
        "LY" to Country("لیبی", "Libya", 434),
        "MA" to Country("مراکش", "Morocco", 504),
        "MC" to Country("موناکو", "Monaco", 492),
        "MD" to Country("مولداوی", "Moldova", 498),
        "ME" to Country("مونته‌نگرو", "Montenegro", 499),
        "MF" to Country("سنت مارتین", "St. Martin", 663),
        "MG" to Country("ماداگاسکار", "Madagascar", 450),
        "MH" to Country("جزایر مارشال", "Marshall Islands", 584),
        "MK" to Country("مقدونیهٔ شمالی", "North Macedonia", 807),
        "ML" to Country("مالی", "Mali", 466),
        "MM" to Country("میانمار (برمه)", "Myanmar (Burma)", 104),
        "MN" to Country("مغولستان", "Mongolia", 496),
        "MO" to Country("ماکائو، منطقهٔ ویژهٔ اداری چین", "Macao SAR China", 446),
        "MP" to Country("جزایر ماریانای شمالی", "Northern Mariana Islands", 580),
        "MQ" to Country("مارتینیک", "Martinique", 474),
        "MR" to Country("موریتانی", "Mauritania", 478),
        "MS" to Country("مونت‌سرات", "Montserrat", 500),
        "MT" to Country("مالت", "Malta", 470),
        "MU" to Country("موریس", "Mauritius", 480),
        "MV" to Country("مالدیو", "Maldives", 462),
        "MW" to Country("مالاوی", "Malawi", 454),
        "MX" to Country("مکزیک", "Mexico", 484),
        "MY" to Country("مالزی", "Malaysia", 458),
        "MZ" to Country("موزامبیک", "Mozambique", 508),
        "NA" to Country("نامیبیا", "Namibia", 516),
        "NC" to Country("کالدونیای جدید", "New Caledonia", 540),
        "NE" to Country("نیجر", "Niger", 562),
        "NF" to Country("جزیرهٔ نورفولک", "Norfolk Island", 574),
        "NG" to Country("نیجریه", "Nigeria", 566),
        "NI" to Country("نیکاراگوئه", "Nicaragua", 558),
        "NL" to Country("هلند", "Netherlands", 528),
        "NO" to Country("نروژ", "Norway", 578),
        "NP" to Country("نپال", "Nepal", 524),
        "NR" to Country("نائورو", "Nauru", 520),
        "NU" to Country("نیوئه", "Niue", 570),
        "NZ" to Country("نیوزیلند", "New Zealand", 554),
        "OM" to Country("عمان", "Oman", 512),
        "PA" to Country("پاناما", "Panama", 591),
        "PE" to Country("پرو", "Peru", 604),
        "PF" to Country("پلی‌نزی فرانسه", "French Polynesia", 258),
        "PG" to Country("پاپوا گینهٔ نو", "Papua New Guinea", 598),
        "PH" to Country("فیلیپین", "Philippines", 608),
        "PK" to Country("پاکستان", "Pakistan", 586),
        "PL" to Country("لهستان", "Poland", 616),
        "PM" to Country("سن پیر و میکلن", "St. Pierre & Miquelon", 666),
        "PN" to Country("جزایر پیت‌کرن", "Pitcairn Islands", 612),
        "PR" to Country("پورتوریکو", "Puerto Rico", 630),
        "PS" to Country("سرزمین‌های فلسطینی", "Palestinian Territories", 275),
        "PT" to Country("پرتغال", "Portugal", 620),
        "PW" to Country("پالائو", "Palau", 585),
        "PY" to Country("پاراگوئه", "Paraguay", 600),
        "QA" to Country("قطر", "Qatar", 634),
        "RE" to Country("رئونیون", "Réunion", 638),
        "RO" to Country("رومانی", "Romania", 642),
        "RS" to Country("صربستان", "Serbia", 688),
        "RU" to Country("روسیه", "Russia", 643),
        "RW" to Country("رواندا", "Rwanda", 646),
        "SA" to Country("عربستان سعودی", "Saudi Arabia", 682),
        "SB" to Country("جزایر سلیمان", "Solomon Islands", 90),
        "SC" to Country("سیشل", "Seychelles", 690),
        "SD" to Country("سودان", "Sudan", 729),
        "SE" to Country("سوئد", "Sweden", 752),
        "SG" to Country("سنگاپور", "Singapore", 702),
        "SH" to Country("سنت هلن", "St. Helena", 654),
        "SI" to Country("اسلوونی", "Slovenia", 705),
        "SJ" to Country("سوالبارد و یان ماین", "Svalbard & Jan Mayen", 744),
        "SK" to Country("اسلواکی", "Slovakia", 703),
        "SL" to Country("سیرالئون", "Sierra Leone", 694),
        "SM" to Country("سان‌مارینو", "San Marino", 674),
        "SN" to Country("سنگال", "Senegal", 686),
        "SO" to Country("سومالی", "Somalia", 706),
        "SR" to Country("سورینام", "Suriname", 740),
        "SS" to Country("سودان جنوبی", "South Sudan", 728),
        "ST" to Country("سائوتومه و پرینسیپ", "São Tomé & Príncipe", 678),
        "SV" to Country("السالوادور", "El Salvador", 222),
        "SX" to Country("سنت مارتن", "Sint Maarten", 534),
        "SY" to Country("سوریه", "Syria", 760),
        "SZ" to Country("اسواتینی", "Eswatini", 748),
        "TC" to Country("جزایر تورکس و کایکوس", "Turks & Caicos Islands", 796),
        "TD" to Country("چاد", "Chad", 148),
        "TF" to Country("سرزمین‌های جنوب فرانسه", "French Southern Territories", 260),
        "TG" to Country("توگو", "Togo", 768),
        "TH" to Country("تایلند", "Thailand", 764),
        "TJ" to Country("تاجیکستان", "Tajikistan", 762),
        "TK" to Country("توکلائو", "Tokelau", 772),
        "TL" to Country("تیمور-لسته", "Timor-Leste", 626),
        "TM" to Country("ترکمنستان", "Turkmenistan", 795),
        "TN" to Country("تونس", "Tunisia", 788),
        "TO" to Country("تونگا", "Tonga", 776),
        "TR" to Country("ترکیه", "Turkey", 792),
        "TT" to Country("ترینیداد و توباگو", "Trinidad & Tobago", 780),
        "TV" to Country("تووالو", "Tuvalu", 798),
        "TW" to Country("تایوان", "Taiwan", 158),
        "TZ" to Country("تانزانیا", "Tanzania", 834),
        "UA" to Country("اوکراین", "Ukraine", 804),
        "UG" to Country("اوگاندا", "Uganda", 800),
        "UM" to Country("جزایر دورافتادهٔ ایالات متحده", "U.S. Outlying Islands", 581),
        "US" to Country("ایالات متحده", "United States", 840),
        "UY" to Country("اروگوئه", "Uruguay", 858),
        "UZ" to Country("ازبکستان", "Uzbekistan", 860),
        "VA" to Country("واتیکان", "Vatican City", 336),
        "VC" to Country("سنت وینسنت و گرنادین", "St. Vincent & Grenadines", 670),
        "VE" to Country("ونزوئلا", "Venezuela", 862),
        "VG" to Country("جزایر ویرجین بریتانیا", "British Virgin Islands", 92),
        "VI" to Country("جزایر ویرجین ایالات متحده", "U.S. Virgin Islands", 850),
        "VN" to Country("ویتنام", "Vietnam", 704),
        "VU" to Country("وانواتو", "Vanuatu", 548),
        "WF" to Country("والیس و فوتونا", "Wallis & Futuna", 876),
        "WS" to Country("ساموآ", "Samoa", 882),
        "YE" to Country("یمن", "Yemen", 887),
        "YT" to Country("مایوت", "Mayotte", 175),
        "ZA" to Country("افریقای جنوبی", "South Africa", 710),
        "ZM" to Country("زامبیا", "Zambia", 894),
        "ZW" to Country("زیمبابوه", "Zimbabwe", 716)
    )

    fun name(code: String, fa: Boolean): String {
        val c = ALL[code.uppercase()] ?: return code
        return if (fa) c.fa else c.en
    }

    fun num(code: String): Int = ALL[code.uppercase()]?.num ?: 0

    private val byEn: List<Pair<String, String>> = ALL.entries
        .map { it.key to it.value.en.lowercase() }
        .filter { it.second.length >= 4 }
        .sortedByDescending { it.second.length }

    private val byFa: List<Pair<String, String>> = ALL.entries
        .map { it.key to it.value.fa }
        .filter { it.second.length >= 3 }
        .sortedByDescending { it.second.length }

    /** Finds a country code from the config remark: flag emoji, a two letter tag or a country name. */
    fun detect(remark: String): String {
        if (remark.isBlank()) return "XX"
        val flag = flagCode(remark)
        if (flag != null) return flag
        val tokens = remark.uppercase().split(Regex("[^A-Z]+"))
        for (token in tokens) if (token.length == 2 && ALL.containsKey(token)) return token
        val lower = remark.lowercase()
        for ((code, name) in byEn) if (lower.contains(name)) return code
        for ((code, name) in byFa) if (remark.contains(name)) return code
        return "XX"
    }

    private fun flagCode(text: String): String? {
        var i = 0
        val letters = StringBuilder()
        while (i < text.length) {
            val cp = text.codePointAt(i)
            if (cp in 0x1F1E6..0x1F1FF) {
                letters.append(('A' + (cp - 0x1F1E6)))
                if (letters.length == 2) {
                    val code = letters.toString()
                    if (ALL.containsKey(code)) return code
                    letters.setLength(0)
                }
            } else if (letters.isNotEmpty()) {
                letters.setLength(0)
            }
            i += Character.charCount(cp)
        }
        return null
    }

    fun flagEmoji(code: String): String {
        val up = code.uppercase()
        if (up.length != 2 || up.any { it !in 'A'..'Z' }) return ""
        val sb = StringBuilder()
        for (ch in up) sb.appendCodePoint(0x1F1E6 + (ch - 'A'))
        return sb.toString()
    }
}
