/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import TidyDimensionChart from './TidyDimensionChart';
import { getTidyDimensionChartConfig } from './TidyDimensionChartControlConfig';

class TidyDimensionChartControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isUpdateDimensionNameState: false,
        };
        this.isInputState = false;
    }

    render() {
        const { selected, componentState, component, dataSource, isMoving, lang, dataSourceNames } = this.props;
        const formConfig = getTidyDimensionChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            dimensionName,
            chartType,
            DataSourceName,
            isShowNullValue,
            isShowXLabel,
            borderColor,
            borderWidth,
            borderType,
            isFunction,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const chartParams = { dimensionName };
        const chartConfig = { chartType, isShowNullValue, isShowXLabel, isFunction, borderColor, borderWidth, borderType };

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            chartConfig.DataSourceName = DataSourceName;
        }

        let metricSet = null;
        let dataStatus = null;
        const currentLowerCode = dimensionName && dimensionName.toUpperCase();
        if (chartConfig.DataSourceName) {
            dataSource &&
                dataSource.forEach((item) => {
                    const { data, name, status, id } = item;
                    const { dimensions, cycles } = data || {};
                    if (name == DataSourceName) {
                        dataStatus = status;
                        const currentDimension =
                            dimensions &&
                            dimensions.find((item) => {
                                const lowerCode = item.code && item.code.toUpperCase();
                                return lowerCode == currentLowerCode;
                            });
                        let dimensionsList = currentDimension ? [currentDimension] : [];
                        metricSet = { dimensions: dimensionsList, cycles: cycles };
                    }
                });
        }

        if (componentState == 'archived') {
            return (
                <TidyDimensionChart
                    componentState={componentState}
                    params={chartParams}
                    chartConfig={chartConfig}
                    dataSource={metricSet}
                    isMoving={isMoving}
                    selected={selected}
                    dataStatus={dataStatus}
                    onChange={this.handleSettingDimensionChange.bind(this)}
                    onDataRequest={this.handleListenTidyDimensionChartDataRequest.bind(this)}
                    onFocus={this.handleInputFocus.bind(this)}
                    onBlur={this.handleInputBlur.bind(this)}
                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}
                />
            );
        }

        const defaultStyle = { position: 'absolute', top, left };
        let className = (!componentState || componentState == 'edit') && 'v-dimension-normal-border v-cursor-move';
        if (selected) {
            className = 'v-dimension-primary-border';
        }

        return (
            <div
                style={defaultStyle}
                className={className}
                onMouseDown={this.handleMoveTidyDimensionChart.bind(this)}
                onClick={this.handleSelectTidyDimensionChart.bind(this)}
            >
                <TidyDimensionChart
                    componentState={componentState}
                    params={chartParams}
                    chartConfig={chartConfig}
                    dataSource={metricSet}
                    isMoving={isMoving}
                    selected={selected}
                    dataStatus={dataStatus}
                    onChange={this.handleSettingDimensionChange.bind(this)}
                    onDataRequest={this.handleListenTidyDimensionChartDataRequest.bind(this)}
                    onFocus={this.handleInputFocus.bind(this)}
                    onBlur={this.handleInputBlur.bind(this)}
                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}
                />
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, lang, dataSource, selected, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            const { isUpdateDimensionNameState } = this.state;
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                dataSource != nextProps.dataSource ||
                isUpdateDimensionNameState != nextState.isUpdateDimensionNameState ||
                nextProps.isMoving ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleListenDimensionChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenTidyDimensionChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleInputFocus(e) {
        this.isInputState = true;
        const { onInputFocus } = this.props;
        onInputFocus && onInputFocus(e);
    }

    handleInputBlur(e) {
        this.isInputState = false;
        const { onInputBlur } = this.props;
        onInputBlur && onInputBlur(e);
    }

    handleMoveTidyDimensionChart(e) {
        if (this.isInputState) {
            return;
        }
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectTidyDimensionChart(e) {
        if (this.isInputState) {
            return;
        }
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleSettingDimensionChange(value) {
        const { component, onChange, index, componentState } = this.props;
        if (!componentState || componentState == 'edit') {
            this.setState({
                isUpdateDimensionNameState: !this.state.isUpdateDimensionNameState,
            });
        }
        const { attributes } = component || {};
        let attributesJson = attributes && Object.assign({}, attributes);
        if (attributesJson.dimensionName) {
            attributesJson.dimensionName.value = value;
        }
        const currentComponent = Object.assign({}, component, { attributes: attributesJson });
        onChange && onChange(currentComponent, index);
    }
}

export default reduxUtility.connectComponent({
    component: TidyDimensionChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
