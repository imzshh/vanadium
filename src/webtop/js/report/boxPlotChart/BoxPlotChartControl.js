/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import BoxPlotChart from './BoxPlotChart';
import { getBoxPlotChartConfig } from './BoxPlotChartConfig';

class BoxPlotChartControl extends Component {
    constructor(props) {
        super(props);
        this.isInputState = false;
    }

    render() {
        const { selected, componentState, component, dataSource, isMoving, lang, dataSourceNames } = this.props;
        const formConfig = getBoxPlotChartConfig(lang);
        const { top, left, width, height, dimensionName, chartType, DataSourceName, borderColor, borderWidth, borderType } =
            objectUtility.integratedReportComponentData(this.props, formConfig);
        const chartParams = { dimensionName };
        const chartConfig = { borderColor, borderWidth, borderType };

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            chartConfig.DataSourceName = DataSourceName;
        }

        let metricSet = null;
        let dataStatus = null;
        let dimensionsInfo = null;
        const currentLowerCode = dimensionName && dimensionName.toUpperCase();
        if (chartConfig.DataSourceName) {
            dataSource &&
                dataSource.forEach((item) => {
                    const { data, name, status, id } = item;
                    const { dimensions } = data || {};
                    if (name == DataSourceName) {
                        dimensionsInfo = dimensions;
                        dataStatus = status;
                        let dimensionsList = [];
                        dimensions &&
                            dimensions.forEach((item) => {
                                const lowerCode = item.code && item.code.toUpperCase();
                                if (lowerCode == currentLowerCode) {
                                    dimensionsList.push(item);
                                }
                            });
                        metricSet = { dimensions: dimensionsList };
                    }
                });
        }

        if (componentState == 'archived') {
            return (
                <BoxPlotChart
                    componentState={componentState}
                    params={chartParams}
                    chartConfig={chartConfig}
                    dataSource={metricSet}
                    isMoving={isMoving}
                    selected={selected}
                    dataStatus={dataStatus}
                    dimensionsInfo={dimensionsInfo}
                    onChange={this.handleSettingDimensionChange.bind(this)}
                    onFocus={this.handleInputFocus.bind(this)}
                    onBlur={this.handleInputBlur.bind(this)}
                    onLoaded={this.handleListenBoxPlotMounted.bind(this)}
                />
            );
        }

        const defaultStyle = { position: 'absolute', top, left };
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }

        return (
            <div
                style={defaultStyle}
                className={className}
                onMouseDown={this.handleMoveBoxPlotChart.bind(this)}
                onClick={this.handleSelectBoxPlotChart.bind(this)}
            >
                <BoxPlotChart
                    componentState={componentState}
                    params={chartParams}
                    chartConfig={chartConfig}
                    dataSource={metricSet}
                    isMoving={isMoving}
                    selected={selected}
                    dataStatus={dataStatus}
                    dimensionsInfo={dimensionsInfo}
                    onChange={this.handleSettingDimensionChange.bind(this)}
                    onFocus={this.handleInputFocus.bind(this)}
                    onBlur={this.handleInputBlur.bind(this)}
                    onLoaded={this.handleListenBoxPlotMounted.bind(this)}
                />
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, lang, dataSource, selected, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                dataSource != nextProps.dataSource ||
                nextProps.isMoving ||
                nextProps.isZoom ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleListenBoxPlotMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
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

    handleMoveBoxPlotChart(e) {
        if (this.isInputState) {
            return;
        }
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectBoxPlotChart(e) {
        if (this.isInputState) {
            return;
        }
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleSettingDimensionChange(value) {
        const { component, onChange, index } = this.props;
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
    component: BoxPlotChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
