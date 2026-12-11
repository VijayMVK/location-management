export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATE_TIME_FORMAT = 'YYYY-MM-DDTHH:mm';
export const MEDIUM_DATE_FORMAT = 'MMM D, YYYY';
export const DUFRY_DATE_FORMAT_DMY = 'dd/MM/yyyy';
export const DUFRY_DATE_FORMAT_DMY_Time = 'dd/MM/yyyy HH:mm:ss';
export const DUFRY_DATE_FORMAT_DMY_TIME_toString = (date: Date) => {
    if (Number.isNaN(date.getTime())) {
        return '-';
    }
    let dateString = DUFRY_DATE_FORMAT_DMY_Time;
    dateString = dateString.replace('HH', ('0' + date.getUTCHours().toString()).slice(-2));
    dateString = dateString.replace('mm', ('0' + date.getUTCMinutes().toString()).slice(-2));
    dateString = dateString.replace('ss', ('0' + date.getUTCSeconds().toString()).slice(-2));

    dateString = dateString.replace('dd', ('0' + date.getUTCDate().toString()).slice(-2));
    dateString = dateString.replace('MM', ('0' + (date.getUTCMonth() + 1).toString()).slice(-2));
    dateString = dateString.replace('yyyy', date.getUTCFullYear().toString());
    return dateString;
};
export const DUFRY_DATE_FORMAT_DMY_toString = (date: Date) => {
    if (Number.isNaN(date.getTime())) {
        return '-';
    }
    let dateString = DUFRY_DATE_FORMAT_DMY;
    dateString = dateString.replace('dd', ('0' + date.getUTCDate().toString()).slice(-2));
    dateString = dateString.replace('MM', ('0' + (date.getMonth() + 1).toString()).slice(-2));
    dateString = dateString.replace('yyyy', date.getFullYear().toString());
    return dateString;
};
export const DUFRY_DATE_FORMAT_DMY_Time_toString = (date: Date) => {
    if (!date) {
        return '-';
    }
    let dateString = DUFRY_DATE_FORMAT_DMY_Time;
    dateString = dateString.replace('dd', ('0' + date.getUTCDate().toString()).slice(-2));
    dateString = dateString.replace('MM', ('0' + (date.getMonth() + 1).toString()).slice(-2));
    dateString = dateString.replace('yyyy', date.getFullYear().toString());
    dateString = dateString.replace('HH', ('0' + date.getHours().toString()).slice(-2));
    dateString = dateString.replace('mm', ('0' + date.getMinutes().toString()).slice(-2));
    return dateString;
};
export const DUFRY_DATE_FORMAT_DMY_toServerDate = (dateString: string) => {
    const format = DUFRY_DATE_FORMAT_DMY;
    let i = format.indexOf('dd');
    const dd = dateString.substring(i, i + 2);
    i = format.indexOf('MM');
    const MM = dateString.substring(i, i + 2);
    i = format.indexOf('yyyy');
    const yyyy = dateString.substring(i, i + 4);
    const date = new Date();
    date.setUTCDate(Number.parseInt(dd, 10));
    date.setMonth(Number.parseInt(MM, 10) - 1);
    date.setFullYear(Number.parseInt(yyyy, 10));
    return date;
};

export const MATERIAL_DATE_FORMATS = {
    parse: {
        dateInput: 'LL'
    },
    display: {
        dateInput: 'DD/MM/YYYY',
        monthYearLabel: 'YYYY',
        dateA11yLabel: 'LL',
        monthYearA11yLabel: 'YYYY'
    }
};
