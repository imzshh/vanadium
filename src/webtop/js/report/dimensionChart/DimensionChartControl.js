/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import DimensionChart from './DimensionChart';
import { getDimensionChartConfig } from './DimensionChartControlConfig';

class DimensionChartControl extends Component {
    render() {
        const { selected, componentState, component, dataSource, isMoving, lang, dataSourceNames } = this.props;
        const formConfig = getDimensionChartConfig(lang);
        const {
            top,
            left,
            dimensionId,
            timeFrom,
            timeTo,
            codes,
            limit,
            chartType,
            DataSourceName,
            isShowNullValue,
            statisticParams,
            isShowXLabel,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const chartParams = { dimensionId, timeFrom, timeTo, codes, limit };
        const chartConfig = { chartType, isShowNullValue, isShowXLabel, borderColor, borderWidth, borderType, statisticParams, DataSourceName };

        let metricSet = null;
        let dataStatus = null;
        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) == -1) {
            dataStatus = 600;
        }

        dataSource &&
            dataSource.forEach((item) => {
                const { data, name, status, id } = item;
                if (DataSourceName) {
                    const { dimensions } = data || {};
                    if (name == DataSourceName) {
                        dataStatus = status;
                        let dimensionsList = [];
                        dimensions &&
                            dimensions.forEach((dimension) => {
                                if (dimension.id == dimensionId) {
                                    dimensionsList.push(dimension);
                                }
                            });
                        metricSet = { dimensions: dimensionsList };
                    }
                } else {
                    if (component.id == id) {
                        metricSet = data;
                        dataStatus = status;
                    }
                }
            });

        if (componentState == 'archived') {
            return (
                <DimensionChart
                    selected={selected}
                    componentState={componentState}
                    chartConfig={chartConfig}
                    params={chartParams}
                    dataStatus={dataStatus}
                    isMoving={isMoving}
                    dataSource={metricSet}
                    onDataRequest={this.handleListenDimensionChartDataRequest.bind(this)}
                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}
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
                onMouseDown={this.handleMoveDimensionChart.bind(this)}
                onClick={this.handleSelectDimensionChart.bind(this)}
            >
                <DimensionChart
                    selected={selected}
                    componentState={componentState}
                    chartConfig={chartConfig}
                    params={chartParams}
                    dataStatus={dataStatus}
                    isMoving={isMoving}
                    dataSource={metricSet}
                    onDataRequest={this.handleListenDimensionChartDataRequest.bind(this)}
                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}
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

    handleListenDimensionChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenDimensionChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveDimensionChart(e) {
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectDimensionChart(e) {
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }
}

export default reduxUtility.connectComponent({
    component: DimensionChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
