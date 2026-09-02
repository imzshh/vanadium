/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

import FontSizeControl from '../FontSizeControl';
import { Table } from 'antd';
const { Column } = Table;

class PartSizeQualificationRateTable extends Component {
    render() {
        const { lang, data, params } = this.props;
        if (!data) {
            return null;
        }
        const columns = [];
        const dataSource = [];
        let dataLength = (data && data.length) || 0;
        if (data && params) {
            const { countBy = 'byChar', isUndeterminedSelected, isTrendSelected, isRejectSelected } = params;
            let nameObj, remarkObj, weekObj, greenValue, yellowValue, redValue;
            data.forEach((item, index) => {
                !nameObj && (nameObj = {});
                !remarkObj && (remarkObj = {});
                !weekObj && (weekObj = {});
                !greenValue && (greenValue = {});
                !yellowValue && (yellowValue = {});
                !redValue && (redValue = {});
                let greenData = 0,
                    yellowData = 0,
                    redData = 0,
                    fuchsiaData = 0,
                    grayData = 0;
                let { measuredCount, undeterminedCount, inTrendCount, inSpecCount, inRejectCount } = item;
                const { name, beginTime, target } = item;
                const { detail } = target || {};
                const { qualityStatistic } = detail || {};
                const extraAttributes = detail.extraAttributes || {};

                if (countBy == 'byPoint') {
                    measuredCount = item.measuredPointCount || 0;
                    undeterminedCount = item.undeterminedPointCount || 0;
                    inTrendCount = item.inTrendPointCount || 0;
                    inSpecCount = item.inSpecPointCount || 0;
                    inRejectCount = item.inRejectPointCount || 0;
                }

                if (isUndeterminedSelected) {
                    grayData = undeterminedCount;
                }
                if (!isTrendSelected && !isRejectSelected) {
                    greenData = inSpecCount;
                    redData = measuredCount - inSpecCount;
                } else if (isTrendSelected && !isRejectSelected) {
                    greenData = inTrendCount;
                    yellowData = inSpecCount - inTrendCount;
                    redData = measuredCount - inSpecCount;
                } else if (!isTrendSelected && isRejectSelected) {
                    greenData = inSpecCount;
                    redData = measuredCount - inSpecCount;
                } else if (isTrendSelected && isRejectSelected) {
                    greenData = inTrendCount;
                    yellowData = inSpecCount - inTrendCount;
                    redData = measuredCount - inSpecCount;
                }
                columns.push({
                    title: name,
                    dataIndex: name,
                    key: index,
                    width: `${100 / dataLength}%`,
                    render: (text, row, index) => {
                        return <div className="v-table-td-content">{text}</div>;
                    },
                });
                let title = '';
                if (extraAttributes.LifeStage && extraAttributes.ProductSN) {
                    title = extraAttributes.LifeStage + '-' + extraAttributes.ProductSN;
                } else {
                    title = extraAttributes.LifeStage || extraAttributes.ProductSN || '';
                }
                dataSource.push({
                    title,
                    remark: extraAttributes.Remark,
                    measurementSN: extraAttributes.MeasurementSN,
                    redData: redData,
                    yellowData: yellowData,
                    greenData: greenData,
                });
            });
        }

        return (
            <div className="v-report-table">
                <ul className="v-report-table-title">
                    <li style={{ height: '30px', lineHeight: '30px' }}>No.</li>
                    <li>Remark</li>
                    <li>Week</li>
                    <li>
                        <div className="v-normal-container" style={{ backgroundColor: webtopUtility.getRedColor() }}>
                            <FontSizeControl size={8}>{'>100%Tol.'}</FontSizeControl>
                        </div>
                    </li>
                    <li>
                        <div className="v-normal-container" style={{ backgroundColor: webtopUtility.getYellowColor() }}>
                            <FontSizeControl size={8}>{'>75%Tol.'}</FontSizeControl>
                        </div>
                    </li>
                    <li>
                        <div className="v-normal-container" style={{ backgroundColor: webtopUtility.getGreenColor() }}>
                            <FontSizeControl size={8}>{'≤75%Tol.'}</FontSizeControl>
                        </div>
                    </li>
                </ul>
                {dataSource && dataSource.length ? (
                    <div className="v-report-table-content">
                        <div style={{ width: dataLength > 14 ? '100%' : `${(dataLength * 100) / 14}%` }} className="clearfix">
                            {dataSource.map((item) => {
                                return (
                                    <ul className="v-part-rate-table" style={{ width: `${100 / dataLength}%` }}>
                                        <li style={{ height: '30px', lineHeight: '15px', fontSize: '10px' }}>{renderTitle(item.title)}</li>
                                        <li>{item.remark}</li>
                                        <li>{item.measurementSN}</li>
                                        <li>{item.redData}</li>
                                        <li>{item.yellowData}</li>
                                        <li>{item.greenData}</li>
                                    </ul>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    ''
                )}
            </div>
        );
    }
}

function renderTitle(title) {
    if (!title) {
        return title;
    }

    var pos = title.indexOf('-');
    if (pos === -1) {
        return title;
    }

    var firstLine = title.substr(0, pos + 1);
    var secondLine = title.substr(pos + 1);

    return (
        <span>
            {firstLine}
            <br />
            {secondLine}
        </span>
    );
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateTable,
    stateProps: ['lang'],
    actionProps: [],
});
