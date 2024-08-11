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
import echarts, { line, bar } from 'echarts';

import DefaultContentPromptControl from '../DefaultContentPromptControl';
import FontSizeControl from '../FontSizeControl';
import LoadingControl from '../LoadingControl';
import { setBoxPlotChartOptions } from './boxPlotChartOptions';
import { Modal } from 'antd';
const confirm = Modal.confirm;

class BoxPlotChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            isInput: false,
            isExistDimension: null,
        };
    }

    render() {
        const { params, chartConfig, componentState, lang, dataSource, selected, dimensionsInfo, isMoving } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading, isInput, isExistDimension } = this.state;
        const { dimensionName } = params || {};
        const { borderColor, borderWidth, borderType, DataSourceName } = chartConfig || {};
        let borderStyle = {};
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }
        const { dimensions } = dataSource || {};
        let specUpper = '-';
        let specLower = '-';
        let partId = '';
        let titleStyle = {
            position: 'relative',
        };
        let dimensionId = '';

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
            specUpper = toleranceJson.SpecUpper != null ? (toleranceJson.SpecUpper > 0 ? '+' + toleranceJson.SpecUpper : toleranceJson.SpecUpper) : '-';
            specLower = toleranceJson.SpecLower != null ? (toleranceJson.SpecLower > 0 ? '+' + toleranceJson.SpecLower : toleranceJson.SpecLower) : '-';
        }
        const chartClassName = isLoading || !dataSource || !dimensions[0] ? 'v-hide-div' : 'v-relative-container';
        let subTitle = '';
        if (!DataSourceName) {
            subTitle = lang.unBindDataSource;
        }
        if (!dimensionName) {
            subTitle = lang.noSettingDimension;
        }
        let controlClassName = 'v-boxplot-container';
        if (selected && (!componentState || componentState == 'edit')) {
            controlClassName = 'v-boxplot-container v-cursor-move';
        }
        let dimensionNameHtml = dimensionName;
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
            dimensionNameHtml = dimensionName && (
                <Link className="v-dimension-control-title" to={`parts/${partId}/points/${dimensionId}/tendency`} target="_blank">
                    {dimensionName}
                </Link>
            );
        }

        dimensionNameHtml = <FontSizeControl size={12}>{dimensionNameHtml}</FontSizeControl>;

        return (
            <div className={controlClassName}>
                <div className="v-boxplot-header">
                    <div className="v-boxplot-tol">
                        <FontSizeControl size={8}>
                            <div>
                                Tol:{specUpper}\{specLower}
                            </div>
                        </FontSizeControl>
                    </div>
                    <div className="v-boxplot-title">
                        <FontSizeControl size={10}>LDHDKJK[Y]</FontSizeControl>
                    </div>
                </div>
                <div ref="boxPlotChart" className="v-boxplot-chart"></div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, dataSource, chartConfig } = this.props;
        const { DataSourceName } = chartConfig || {};
        this.setBoxPlotChart();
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

    setBoxPlotChart() {
        const { dataSource } = this.props;
        this.chart && rendererUtility.disposeChart(this.chart);
        this.chart = rendererUtility.renderChart(this.refs.boxPlotChart);
        const options = setBoxPlotChartOptions(null, { echarts });
        this.chart.setOption(options);
    }
}
export default reduxUtility.connectComponent({
    component: BoxPlotChart,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
