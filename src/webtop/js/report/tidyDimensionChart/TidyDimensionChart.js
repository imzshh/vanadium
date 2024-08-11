/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import { Link } from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as metricSetApi from '../../apis/metricSetApi';

import DefaultContentPromptControl from '../DefaultContentPromptControl';
import FontSizeControl from '../FontSizeControl';
import DimensionBarChart from './DimensionBarChart';
import LoadingControl from '../LoadingControl';
import { Modal } from 'antd';
const confirm = Modal.confirm;

class DimensionChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            isInput: false,
            isExistDimension: null,
        };
    }

    render() {
        const { params, chartConfig, componentState, lang, dataSource, selected, isMoving } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading, isInput, isExistDimension } = this.state;
        const { dimensionName } = params || {};
        const { borderColor, borderWidth, borderType, isFunction, DataSourceName } = chartConfig || {};
        let borderStyle = {};
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }
        const { dimensions } = dataSource || {};
        let rangeValue = '-';
        let meanValue = '-';
        let specUpper = '-';
        let specLower = '-';
        let partId = '';
        let titleStyle = {
            position: 'relative',
        };
        let dimensionId = '';
        let backgroundColor = '#ffffff';
        if (isFunction) {
            borderStyle.backgroundColor = '#e0e0e0';
            backgroundColor = '#e0e0e0';
            titleStyle = {
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: '#80ffff',
            };
        }
        if (dimensions) {
            const { statistic, tolerances, id, code, name, modelId } = dimensions[0] || {};
            dimensionId = id;
            partId = modelId;
            const { range, average } = statistic || {};
            let toleranceJson = {};
            if (tolerances) {
                tolerances.forEach((item) => {
                    toleranceJson[item.code] = item.value;
                });
            }
            rangeValue = range != null ? objectUtility.toFixed(range, 2) : '-';
            meanValue = average != null ? objectUtility.toFixed(average, 2) : '-';
            specUpper = toleranceJson.SpecUpper != null ? (toleranceJson.SpecUpper > 0 ? '+' + toleranceJson.SpecUpper : toleranceJson.SpecUpper) : '-';
            specLower = toleranceJson.SpecLower != null ? (toleranceJson.SpecLower > 0 ? '+' + toleranceJson.SpecLower : toleranceJson.SpecLower) : '-';
        }

        let subTitle = '';
        if (!DataSourceName) {
            subTitle = lang.unBindDataSource;
        }
        if (!dimensionName) {
            subTitle = lang.noSettingDimension;
        }
        let controlTwoClassName = '';
        if (selected && (!componentState || componentState == 'edit')) {
            controlTwoClassName = 'v-cursor-move';
        }
        let dimensionNameHtml = <div className="v-tidy-dimension-table-title">{dimensionName}</div>;
        if (isInput) {
            dimensionNameHtml = (
                <input
                    ref="input"
                    className="v-dimension-control-input"
                    value={dimensionName}
                    onFocus={this.handleFocus.bind(this)}
                    onBlur={this.handleBulr.bind(this)}
                    onChange={this.handleDimensionNameSetting.bind(this)}
                />
            );
        }
        if (componentState == 'view' || componentState == 'export') {
            dimensionNameHtml = dimensionName && <span className="v-tidy-dimension-table-title">{dimensionName}</span>;
        }

        return (
            <table className={`v-tidy-dimension-table ${controlTwoClassName}`} style={borderStyle}>
                <tbody>
                    <tr style={titleStyle} onDoubleClick={this.handleSwitchToInput.bind(this)}>
                        <td colSpan={2}>
                            <div style={{ height: 15, textAlign: 'center' }}>
                                <FontSizeControl size={9}>{dimensionNameHtml}</FontSizeControl>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <div style={{ width: 68, height: 15, lineHeight: '15px', overflow: 'hidden' }}>
                                <FontSizeControl size={8} width={68} keepPosition>
                                    Range:{rangeValue}
                                </FontSizeControl>
                            </div>
                        </td>
                        <td>
                            <div style={{ width: 68, height: 15, lineHeight: '15px', overflow: 'hidden' }}>
                                <FontSizeControl size={8} width={68} keepPosition>
                                    Mean:{meanValue}
                                </FontSizeControl>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td rowSpan={4} colSpan={2}>
                            {componentState == 'export' ? (
                                <div className="v-position-relative" style={{ height: 60 }}>
                                    <div className="v-tidy-dimension-tol-container">
                                        <FontSizeControl size={6}>
                                            <div className="v-tidy-dimension-tol">
                                                Tol:{specUpper}\{specLower}
                                            </div>
                                        </FontSizeControl>
                                    </div>
                                    <div className="v-tidy-dimension-chart">
                                        <DimensionBarChart dataSource={dataSource} isTooltip={!isMoving} />
                                    </div>
                                </div>
                            ) : isLoading ? (
                                <LoadingControl title=" " isLoading={isLoading} style={{ height: 60, backgroundColor: backgroundColor }} />
                            ) : !dimensions || !dimensions[0] ? (
                                <div style={{ height: 60 }}>
                                    <DefaultContentPromptControl
                                        isShow={true}
                                        title={lang.noDimension}
                                        subTitle={subTitle}
                                        style={{ color: webtopUtility.getRedColor() }}
                                    />
                                </div>
                            ) : (
                                <div className="v-position-relative" style={{ height: 60 }}>
                                    <div className="v-tidy-dimension-tol-container">
                                        <FontSizeControl size={6}>
                                            <div className="v-tidy-dimension-tol">
                                                Tol:{specUpper}\{specLower}
                                            </div>
                                        </FontSizeControl>
                                    </div>
                                    <div className="v-tidy-dimension-chart">
                                        <DimensionBarChart dataSource={dataSource} isTooltip={!isMoving} />
                                    </div>
                                </div>
                            )}
                        </td>
                    </tr>
                </tbody>
            </table>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, dataSource, chartConfig } = this.props;
        const { DataSourceName } = chartConfig || {};
        this.setLoadDataTimeout();
        if (DataSourceName) {
            if (dataStatus != 100) {
                if (componentState == 'archived' || componentState == 'export') {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        } else {
            if (componentState == 'archived' || componentState == 'export') {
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

    componentWillReceiveProps(nextProps, nextState) {
        const { dataStatus, componentState } = nextProps;
        if (componentState != 'archived' && dataStatus != this.props.dataStatus) {
            this.setState({
                isLoading: dataStatus == 100,
            });
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { onLoaded, componentState, params, dataSource, dataStatus, chartConfig, isMoving } = this.props;
        const { DataSourceName } = chartConfig || {};
        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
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

    handleSwitchToInput() {
        const { componentState } = this.props;
        if (componentState == 'export' || componentState == 'view') {
            return;
        }
        const isInput = !this.state.isInput;
        this.setState(
            {
                isInput: isInput,
            },
            () => {
                if (!isInput) {
                    return;
                }
                const $input = ReactDOM.findDOMNode(this.refs.input);
                $input && $input.focus();
            },
        );
    }

    handleFocus(e) {
        e.stopPropagation();
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleBulr(e) {
        this.setState(
            {
                isInput: false,
            },
            () => {
                const { onBlur } = this.props;
                onBlur && onBlur(e);
            },
        );
    }

    handleDimensionNameSetting(e) {
        e.stopPropagation();
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChart,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
