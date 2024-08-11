import * as typeUtility from './typeUtility';
import * as numberUtility from './numberUtility';

export function calcLowerTrend(ls, us) {
    if (!typeUtility.isNullOrUndefined(us) && !typeUtility.isNullOrUndefined(ls)) {
        return numberUtility.round(ls + (us - ls) / 8, 2); // 0.75 spec
    } else if (!typeUtility.isNullOrUndefined(ls) && typeUtility.isNullOrUndefined(us)) {
        return numberUtility.round(ls * 0.75, 2);
    } else {
        return null;
    }
}

export function calcUpperTrend(ls, us) {
    if (!typeUtility.isNullOrUndefined(us) && !typeUtility.isNullOrUndefined(ls)) {
        return numberUtility.round(us - (us - ls) / 8, 2); // 0.75 spec
    } else if (!typeUtility.isNullOrUndefined(us) && typeUtility.isNullOrUndefined(ls)) {
        return numberUtility.round(us * 0.75, 2);
    } else {
        return null;
    }
}
