/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import FMOutOfToleranceDistributionChart from './FMOutOfToleranceDistributionChart';
import FMOutOfToleranceDistributionControl from './FMOutOfToleranceDistributionBox';
import { getFMOutOfToleranceDistributionChartConfig } from './FMOutOfToleranceDistributionChartControlConfig';

class FMOutOfToleranceDistributionChartControl extends Component {
    render() {
        const { component, selected, componentState, dataSource, isMoving, isZoom, lang, dataSourceNames } = this.props;
        const formConfig = getFMOutOfToleranceDistributionChartConfig(lang);
        const { top, left, width, height, showFormatter, partId, regionId, regionName, DataSourceName, borderColor, borderWidth, borderType, title } =
            objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { regionId, regionName };
        const config = { width, height, showFormatter, borderColor, borderWidth, borderType, regionId, regionName };

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            config.DataSourceName = DataSourceName;
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
        };
        const zoomClassName = isZoom ? '' : 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }

        let chartData = null;
        let dataStatus = null;

        if (config.DataSourceName) {
            dataSource &&
                dataSource.forEach((item) => {
                    const { data, name, status, id } = item;
                    if (name == DataSourceName) {
                        dataStatus = status;
                        chartData = data || [];
                    }
                });
        }

        if (componentState == 'export' || componentState == 'archived') {
            return (
                <div style={defaultStyle}>
                    <FMOutOfToleranceDistributionChart
                        componentState={componentState}
                        componentId={component.id}
                        params={params}
                        chartConfig={config}
                        dataStatus={dataStatus}
                        dataSource={chartData}
                        title={title}
                        onLoaded={this.handleListenChartMounted.bind(this)}
                    />
                </div>
            );
        }
        return (
            <div className={className} style={defaultStyle}>
                <div
                    className="v-report-chart v-position-relative"
                    onMouseDown={this.handleMoveFMOutOfToleranceDistributionChart.bind(this)}
                    onClick={this.handleSelectFMOutOfToleranceDistributionChart.bind(this)}
                >
                    <FMOutOfToleranceDistributionChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        title={title}
                        dataStatus={dataStatus}
                        isMoving={isMoving}
                        dataSource={chartData}
                        onChange={this.handleChartTitleChange.bind(this)}
                        onFocus={this.handleListenInputFocus.bind(this)}
                        onBlur={this.handleListenInputBlur.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'nw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-n-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'n', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'ne', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-w-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'w', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-e-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'e', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'sw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-s-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 's', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e, 'se', defaultStyle)}
                    ></div>
                </div>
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

    handleListenChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleChartTitleChange(value) {
        const { component, onChange, index } = this.props;
        const { attributes } = component || {};
        let attributesJson = attributes && Object.assign({}, attributes);
        if (attributesJson.title) {
            attributesJson.title.value = value;
        } else {
            attributesJson.title = { value };
        }
        const currentComponent = Object.assign({}, component, { attributes: attributesJson });
        onChange && onChange(currentComponent, index);
    }

    handleListenInputFocus(e) {
        this.isInputState = true;
        const { onInputFocus } = this.props;
        onInputFocus && onInputFocus(e);
    }

    handleListenInputBlur(e) {
        this.isInputState = false;
        const { onInputBlur } = this.props;
        onInputBlur && onInputBlur(e);
    }

    handleMoveFMOutOfToleranceDistributionChart(e) {
        if (this.isInputState) {
            return;
        }
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectFMOutOfToleranceDistributionChart(e) {
        if (this.isInputState) {
            return;
        }
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomFMOutOfToleranceDistributionChart(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
