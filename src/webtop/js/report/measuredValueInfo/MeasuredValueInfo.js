/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, { Component } from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as rendererUtility from '../../utilities/rendererUtility';

class MeasuredValueInfo extends Component {
    render() {
        const { dataSource, config, lang, selected, isMoving, componentState } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { top, left } = config || {};
        const modalStyle = {
            top: 10,
            left: 10,
        };

        if (top > 740) {
            modalStyle.top = -130;
        }

        if (left > 980) {
            modalStyle.left = -210;
        }

        let actualValue = '';
        let deviationValue = '';
        let usValue = '';
        let lsValue = '';
        let barColor = webtopUtility.getGrayColor();
        let toleranceJson = {};
        const { code, metrics, tolerances } = dataSource || {};
        tolerances &&
            tolerances.forEach((tolerance) => {
                toleranceJson[tolerance.code] = tolerance.value;
                if (tolerance.code == 'SpecLower') {
                    lsValue = tolerance.value;
                }
                if (tolerance.code == 'SpecUpper') {
                    usValue = tolerance.value;
                }
            });
        metrics &&
            metrics.forEach((metric) => {
                const { flag, actual, deviation } = metric;
                actualValue = actual;
                deviationValue = deviation;
                if (flag == 1 || flag == 4 || flag == 8) {
                    if (chartUtility.isSpecToleranceSet(toleranceJson) && toleranceJson.SpecLower <= deviation && deviation <= toleranceJson.SpecUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                    if (chartUtility.isSpecToleranceSet(toleranceJson) && (toleranceJson.SpecLower > deviation || deviation > toleranceJson.SpecUpper)) {
                        barColor = webtopUtility.getRedColor();
                    }
                    if (flag == 4 || flag == 8) {
                        barColor = webtopUtility.getGrayColor();
                    }
                }
            });
        const { labelType, position, isShowLabelName, isShowDimensionName } = config || {};
        let labelName = '';
        let labelValue = '';
        let labelClassName = 'v-hide-div';
        let labelPositionClassName = 'v-measured-info-top-label';
        if (position == 'top' || !position) {
            labelPositionClassName = 'v-measured-info-top-label';
        } else if (position == 'left') {
            labelPositionClassName = 'v-measured-info-left-label';
        } else if (position == 'right') {
            labelPositionClassName = 'v-measured-info-right-label';
        } else if (position == 'bottom') {
            labelPositionClassName = 'v-measured-info-bottom-label';
        }
        if (labelType == 'noDisplay') {
            labelClassName = 'v-hide-div';
        } else if (labelType == 'actual') {
            labelName = lang.actual ? lang.actual + '：' : '';
            labelValue = actualValue;
            labelClassName = 'v-measured-info-label';
        } else if (labelType == 'deviation') {
            labelName = lang.deviation ? lang.deviation + '：' : '';
            labelValue = deviationValue;
            labelClassName = 'v-measured-info-label';
        }
        if (!isShowLabelName) {
            labelName = '';
        }
        let labelWrapperClassName = '';
        if (isShowDimensionName && labelType && labelType != 'noDisplay') {
            labelWrapperClassName = 'v-measured-info-label-wrapper';
        }
        return (
            <div className="v-measured-info-wrapper">
                <div className={labelWrapperClassName}>
                    <div className={labelPositionClassName}>
                        <div className={isShowDimensionName ? 'v-measured-info-label' : 'v-hide-div'}>{code}</div>
                        <div className={labelClassName}>
                            {labelName}
                            {labelValue}
                        </div>
                    </div>
                </div>
                <div className={'v-measured-info-dimension'}></div>
                <div className={selected ? 'v-measured-info v-primary-border' : 'v-measured-info'} style={{ backgroundColor: barColor }}></div>
                <div style={modalStyle} className={isMoving ? 'v-hide-div' : 'v-measured-info-modal'}>
                    <ul className="v-measured-info-list">
                        <li>
                            {lang.dimension}：{code}
                        </li>
                        <li>
                            {lang.actual}：{actualValue || '-'}
                        </li>
                        <li>
                            {lang.deviation}：{deviationValue || '-'}
                        </li>
                        <li>us：{usValue || '-'}</li>
                        <li>ls：{lsValue || '-'}</li>
                    </ul>
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { componentState, dataStatus, onLoaded } = this.props;
        const { DataSourceName } = this.props.params || {};
        this.setLoadDataTimeout();
        if (DataSourceName) {
            if (dataStatus != 100) {
                if (componentState == 'export' || componentState == 'archived') {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        } else {
            if (componentState == 'export' || componentState == 'archived') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { params, componentState, dataStatus, onLoaded } = this.props;
        const { DataSourceName } = params || {};
        if (DataSourceName) {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                if (componentState == 'export' || componentState == 'archived') {
                    if (this.isRenderedComponent) {
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        }
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }
}

export default reduxUtility.connectComponent({
    component: MeasuredValueInfo,
    stateProps: ['lang'],
    actionProps: [],
});
