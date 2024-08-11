import React from 'react';
import { Link } from 'react-router';
import echarts, { line, bar } from 'echarts';

export function round(number, precision) {
    var factor = Math.pow(10, precision);
    return Math.round(number * factor) / factor;
}

export function renderChart(dom, renderer) {
    return echarts.init(dom, null, { renderer: renderer || 'svg' });
}

export function disposeChart(dom) {
    echarts.dispose(dom);
}

var renderComponentTimeout = 180000;

export function getRenderComponentTimeout() {
    return renderComponentTimeout;
}

export function setRenderComponentTimeout(timeout) {
    if (typeof timeout === 'number') {
        renderComponentTimeout = timeout;
    } else {
        throw new Error('Params "timeout" types are not Numbers');
    }
}

var renderPageTimeout = 300000;

export function getRenderPageTimeout() {
    return renderPageTimeout;
}

export function setRenderPageTimeout(timeout) {
    if (typeof timeout === 'number') {
        renderPageTimeout = timeout;
    } else {
        throw new Error('Params "timeout" types are not Numbers');
    }
}

export function listenComponentRendered(props, callback) {
    const { onLoaded, componentState } = props || {};
    if (componentState == 'export' || componentState == 'archived') {
        const timeout = getRenderComponentTimeout();
        return setTimeout(() => {
            callback && callback();
            onLoaded && onLoaded();
        }, timeout);
    }
}

export function enumRenderer(enumType, lang) {
    return function (value) {
        return renderEnum(value, enumType, lang);
    };
}

export function renderEnum(value, enumType, lang) {
    var enumItem = enumType.getItemByValue(value);
    if (enumItem) {
        return enumItem.text || (lang && lang[enumItem.textName || enumItem.name]) || '';
    }

    var text = '';
    var enumItems = enumType.getItems();
    enumItems.forEach(function (enumItem) {
        if (enumItem.value === value || (value & enumItem.value) > 0) {
            var itemText = enumItem.text || (lang && lang[enumItem.textName || enumItem.name]) || '';
            if (text !== '') {
                text += ',';
            }
            text += itemText;
        }
    });

    return text;
}

export function moneyRenderer(precision) {
    return function (value) {
        return renderMoney(value, precision);
    };
}

export function renderMoney(value, precision) {
    if (!precision) {
        precision = 2;
    }

    value = parseFloat(value) || 0;
    return round(value, precision);
}

export function percentageRenderer(precision) {
    return function (value) {
        return renderPercentage(value, precision);
    };
}

export function renderPercentage(value, precision) {
    if (!precision) {
        precision = 0;
    }

    value = parseFloat(value) || 0;
    return round(value * 100, precision) + '%';
}

export function permillageRenderer(precision) {
    return function (value) {
        return renderPermillage(value, precision);
    };
}

export function renderPermillage(value, precision) {
    if (!precision) {
        precision = 0;
    }

    value = parseFloat(value) || 0;
    return round(value * 1000, precision) + '‰';
}

export function foreignTableFieldRenderer(foreignTable, foreignFieldName) {
    return function (value) {
        return renderForeignTableField(value, foreignTable, foreignFieldName);
    };
}

export function renderForeignTableField(value, foreignTable, foreignFieldName) {
    var record = foreignTable.getById(value);
    if (record) {
        return record.get(foreignFieldName);
    }
}

export function externalAccountDisplayNameRenderer(externalAccounts) {
    return function (value) {
        var externalAccount = externalAccounts.getById(value);
        let v = 'unknow';
        if (externalAccount) v = externalAccount.get('name');
        return <Link to={`/externalAccounts/${value}`}>{v}</Link>;
    };
}

//export function externalAccountDisplayNameRenderer(externalAccounts, securityCompanies) {
//  return function (value) {
//    return renderExternalAccountDisplayName(value, externalAccounts, securityCompanies);
//  };
//}
//
//export function renderExternalAccountDisplayName(value, externalAccounts, securityCompanies) {
//  var externalAccount = externalAccounts.getById(value);
//  if (externalAccount) {
//    var securityCompany = securityCompanies.getById(externalAccount.get('security_company_id'));
//    if (securityCompany) {
//      //return `${securityCompany.get('name')} - ${externalAccount.get('customer_number')}`;
//
//      return (
//        <Link to={`/externalAccounts/${externalAccount.get('id')}/showDetail`}>
//          {`${securityCompany.get('name')} - ${externalAccount.get('customer_number')}`}
//        </Link>
//      );
//
//    } else {
//      //return externalAccount.get('customer_number');
//      return (
//          <Link to={`/externalAccounts/${externalAccount.get('id')}/showDetail`}>
//            {externalAccount.get('customer_number')}
//          </Link>
//      );
//    }
//  }
//}
