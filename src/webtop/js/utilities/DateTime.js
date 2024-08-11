// DateTime

const _SECOND = 1000;
const _MINUTE = 60000;
const _HOUR = 3600000;
const _DAY = 86400000;

const _monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const _regParse1 = /^(\d{4})-(\d{1,2})-(\d{1,2})(?: (\d{1,2}):(\d{1,2}):(\d{1,2})(?:.(\d{1,7}))?)?$/;
const _regParse2 = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: (\d{1,2}):(\d{1,2}):(\d{1,2})(?:.(\d{1,7}))?)?$/;
const _regParseUTC = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:T(\d{1,2}):(\d{1,2}):(\d{1,2})(?:.(\d{1,7}))?)?$/;
const _regParseUTC2 = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:T(\d{1,2}):(\d{1,2}):(\d{1,2})(?:.(\d{1,7}))?)?Z$/;
const _FORMAT_LOACL = 'yyyy-MM-dd HH:mm:ss';
const _FORMAT_UTC = 'yyyy-MM-ddTHH:mm:ssZ';

class DateTime {
    constructor(year, month, date, hours, minutes, seconds, ms) {
        const argLen = arguments.length;
        if (argLen === 0) {
            this._value = new Date();
        } else if (argLen === 1) {
            this._value = new Date(year);
        } else {
            month = month || 0;
            date = date || 0;
            hours = hours || 0;
            minutes = minutes || 0;
            seconds = seconds || 0;
            ms = ms || 0;
            this._value = new Date(year, month - 1, date, hours, minutes, seconds, ms);
        }
    }

    getYear() {
        return this._value.getFullYear();
    }

    getMonth() {
        return this._value.getMonth() + 1;
    }

    getDate() {
        return this._value.getDate();
    }

    getDay() {
        return this._value.getDay();
    }

    getDayOfMonth() {
        return this._value.getDate();
    }

    getDayOfWeek() {
        return this._value.getDay();
    }

    justDate() {
        return new DateTime(this.getYear(), this.getMonth(), this.getDayOfMonth());
    }

    justTime() {
        return new DateTime(this._value.getTime() % _DAY);
    }

    addYears(years) {
        return new DateTime(
            this._value.getFullYear() + years,
            this._value.getMonth() + 1,
            this._value.getDate(),
            this._value.getHours(),
            this._value.getMinutes(),
            this._value.getSeconds(),
            this._value.getMilliseconds(),
        );
    }

    addMonths(months) {
        const totalMonths = this._value.getFullYear() * 12 + this._value.getMonth() + 1 + months;
        const year = Math.floor(totalMonths / 12);
        const month = totalMonths % 12;
        return new DateTime(
            year,
            month,
            this._value.getDate(),
            this._value.getHours(),
            this._value.getMinutes(),
            this._value.getSeconds(),
            this._value.getMilliseconds(),
        );
    }

    addDays(days) {
        return new DateTime(this._value.getTime() + _DAY * days);
    }

    addHours(hours) {
        return new DateTime(this._value.getTime() + _HOUR * hours);
    }

    addMinutes(minutes) {
        return new DateTime(this._value.getTime() + _MINUTE * minutes);
    }

    addSeconds(seconds) {
        return new DateTime(this._value.getTime() + _SECOND * seconds);
    }

    addMilliseconds(milliseconds) {
        return new DateTime(this._value.getTime() + milliseconds);
    }

    toString(format) {
        if (format == null) {
            format = _FORMAT_LOACL;
        }
        return DateTime.format(this._value, format);
    }

    toUTCString() {
        return DateTime.format(this._value, _FORMAT_UTC, true);
    }

    getValue() {
        return new Date(this._value.getTime());
    }

    getTime() {
        return this._value.getTime();
    }

    clone() {
        return new DateTime(this._value.getTime());
    }

    equals(dateTime) {
        if (!dateTime) {
            return false;
        }
        return this._value.getTime() === dateTime._value.getTime();
    }

    lt(dateTime) {
        return DateTime.lt(this, dateTime);
    }

    lte(dateTime) {
        return DateTime.lte(this, dateTime);
    }

    gt(dateTime) {
        return DateTime.gt(this, dateTime);
    }

    gte(dateTime) {
        return DateTime.gte(this, dateTime);
    }
}

DateTime.UTC = function (year, month, date, hours, minutes, seconds, ms) {
    let time;
    const argLen = arguments.length;
    if (argLen === 0) {
        time = new Date().getTime();
    } else if (argLen === 1) {
        time = year;
    } else {
        month = month || 0;
        date = date || 0;
        hours = hours || 0;
        minutes = minutes || 0;
        seconds = seconds || 0;
        ms = ms || 0;
        time = Date.UTC(year, month - 1, date, hours, minutes, seconds, ms);
    }
    return new DateTime(time);
};

DateTime.format = function (value, format, isUTC) {
    var str, strDay, strHour, strMinute, strMonth, strSecond, strYear;
    if (value instanceof DateTime) {
        value = value.getValue();
    }
    if (typeof value === 'number') {
        value = new Date(value);
    } else if (!value instanceof Date) {
        return '';
    }
    if (format == null) {
        format = _FORMAT_LOACL;
    }
    if (isUTC) {
        strYear = value.getUTCFullYear().toString();
        strMonth = (value.getUTCMonth() + 1).toString();
        strDay = value.getUTCDate().toString();
        strHour = value.getUTCHours().toString();
        strMinute = value.getUTCMinutes().toString();
        strSecond = value.getUTCSeconds().toString();
    } else {
        strYear = value.getFullYear().toString();
        strMonth = (value.getMonth() + 1).toString();
        strDay = value.getDate().toString();
        strHour = value.getHours().toString();
        strMinute = value.getMinutes().toString();
        strSecond = value.getSeconds().toString();
    }
    str = format.replace('yyyy', strYear);
    str = str.replace('MMM', _monthNames[value.getMonth()]);
    str = str.replace('MM', strMonth.length === 1 ? '0' + strMonth : strMonth);
    str = str.replace('dd', strDay.length === 1 ? '0' + strDay : strDay);
    str = str.replace('HH', strHour.length === 1 ? '0' + strHour : strHour);
    str = str.replace('mm', strMinute.length === 1 ? '0' + strMinute : strMinute);
    str = str.replace('ss', strSecond.length === 1 ? '0' + strSecond : strSecond);
    str = str.replace('yy', strYear.substr(2));
    str = str.replace('M', strMonth);
    str = str.replace('d', strDay);
    str = str.replace('H', strHour);
    str = str.replace('m', strMinute);
    return str.replace('s', strSecond);
};

DateTime.formatUTC = function (value, format) {
    if (format == null) {
        format = _FORMAT_UTC;
    }
    return this.format(value, format, true);
};

DateTime.parse = function (str) {
    var result;
    if (str instanceof DateTime) {
        return str;
    }
    result = _regParseUTC.exec(str);
    if (result) {
        return DateTime.UTC(
            parseInt(result[1], 10),
            parseInt(result[2], 10),
            parseInt(result[3], 10),
            parseInt(result[4], 10),
            parseInt(result[5], 10),
            parseInt(result[6], 10),
            result[7] && parseInt(result[7].substr(0, 3), 10),
        );
    }
    result = _regParseUTC2.exec(str);
    if (result) {
        return DateTime.UTC(
            parseInt(result[1], 10),
            parseInt(result[2], 10),
            parseInt(result[3], 10),
            parseInt(result[4], 10),
            parseInt(result[5], 10),
            parseInt(result[6], 10),
            result[7] && parseInt(result[7].substr(0, 3), 10),
        );
    }
    result = _regParse1.exec(str);
    if (result) {
        return new DateTime(
            parseInt(result[1], 10),
            parseInt(result[2], 10),
            parseInt(result[3], 10),
            parseInt(result[4], 10),
            parseInt(result[5], 10),
            parseInt(result[6], 10),
            result[7] && parseInt(result[7].substr(0, 3), 10),
        );
    }
    result = _regParse2.exec(str);
    if (result) {
        return new DateTime(
            parseInt(result[3], 10),
            parseInt(result[1], 10),
            parseInt(result[2], 10),
            parseInt(result[4], 10),
            parseInt(result[5], 10),
            parseInt(result[6], 10),
            result[7] && parseInt(result[7].substr(0, 3), 10),
        );
    }
    var dateValue = Date.parse(str);
    if (dateValue) {
        return new DateTime.UTC(dateValue);
    }
    return null;
};

DateTime.now = function () {
    return new DateTime();
};

DateTime.today = function () {
    return new DateTime().justDate();
};

DateTime.equals = function (dateTime1, dateTime2) {
    if (dateTime1) {
        return dateTime1.equals(dateTime2);
    }
    return !dateTime2;
};

DateTime.lt = function (dateTime1, dateTime2) {
    var t1, t2;
    t1 = dateTime1 ? dateTime1.getTime() : 0;
    t2 = dateTime2 ? dateTime2.getTime() : 0;
    return t1 < t2;
};

DateTime.lte = function (dateTime1, dateTime2) {
    return DateTime.lt(dateTime1, dateTime2) || DateTime.equals(dateTime1, dateTime2);
};

DateTime.gt = function (dateTime1, dateTime2) {
    var t1, t2;
    t1 = dateTime1 ? dateTime1.getTime() : 0;
    t2 = dateTime2 ? dateTime2.getTime() : 0;
    return t1 > t2;
};

DateTime.gte = function (dateTime1, dateTime2) {
    return DateTime.gt(dateTime1, dateTime2) || DateTime.equals(dateTime1, dateTime2);
};

export default DateTime;
