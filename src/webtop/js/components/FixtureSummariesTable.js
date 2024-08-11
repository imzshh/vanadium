/**
 * Created by idas on 2016/8/3.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class FixtureSummariesTable extends Component {
    render() {
        const { style, fixtureSummary, lang } = this.props;
        let title = '',
            calibratedX = '',
            calibratedY = '',
            calibratedZ = '',
            shimAdjustedX = '',
            shimAdjustedY = '',
            shimAdjustedZ = '',
            shimTotalX = '',
            shimTotalY = '',
            shimTotalZ = '';
        if (fixtureSummary) {
            title = fixtureSummary.code;
            let lastAdjustment = fixtureSummary.lastAdjustment;
            let lastCalibration = fixtureSummary.lastCalibration;
            if (lastAdjustment) {
                shimAdjustedX = lastAdjustment.shimAdjustedX;
                shimAdjustedY = lastAdjustment.shimAdjustedY;
                shimAdjustedZ = lastAdjustment.shimAdjustedZ;
                shimTotalX = lastAdjustment.shimTotalX;
                shimTotalY = lastAdjustment.shimTotalY;
                shimTotalZ = lastAdjustment.shimTotalZ;
            }
            if (lastCalibration) {
                calibratedX = lastCalibration.calibratedX;
                calibratedY = lastCalibration.calibratedY;
                calibratedZ = lastCalibration.calibratedZ;
            }
        }
        return (
            <div style={style} className="v-fixture-summary-table">
                <div className="v-title">
                    <a onClick={this.handleClickA.bind(this)}>
                        {lang.benchmarkCode}:{title}
                    </a>
                </div>
                <ul>
                    <li>{lang.arguments}</li>
                    <li>X</li>
                    <li>Y</li>
                    <li>Z</li>
                </ul>
                <ul>
                    <li>{lang.calibrated}</li>
                    <li>{calibratedX}</li>
                    <li>{calibratedY}</li>
                    <li>{calibratedZ}</li>
                </ul>
                <ul>
                    <li>{lang.shimAdjusted}</li>
                    <li>{shimAdjustedX}</li>
                    <li>{shimAdjustedY}</li>
                    <li>{shimAdjustedZ}</li>
                </ul>
                <ul>
                    <li>{lang.shimTotal}</li>
                    <li>{shimTotalX}</li>
                    <li>{shimTotalY}</li>
                    <li>{shimTotalZ}</li>
                </ul>
            </div>
        );
    }

    handleClickA() {
        const { onClick, fixtureSummary } = this.props;
        if (onClick) {
            onClick(fixtureSummary.id);
        }
    }
}

export default reduxUtility.connectComponent({
    component: FixtureSummariesTable,
    stateProps: ['lang'],
    actionProps: [],
});
