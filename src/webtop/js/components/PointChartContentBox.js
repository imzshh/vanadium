/**
 * Created by benyue.liu on 2016/9/19.
 */
import React, { Component } from 'react';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import PointDetailsChart from '../components/PointDetailsChart';
import CanvasGlineChart from '../components/CanvasGlineChart';
import PointNoteBox from '../components/PointNoteBox';

class PointChartContentBox extends Component {
    render() {
        const { components, url, statisticParams, chartType, metricSet, isShowNullValue } = this.props;
        let chartOptions = [],
            imgOptions = [],
            lineOptions = [],
            noteOptions = [];
        if (components) {
            let referStyle = null;
            components.forEach((component) => {
                if (component.componentType == 'PartPicture') {
                    referStyle = {
                        left: component.left,
                        top: component.top,
                    };
                }
            });
            components.forEach((component) => {
                if (component.componentType == 'PointStatusInfo') {
                    let styleObj = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        border: '1px solid #d9d9d9',
                    };
                    let position = [0, 0];
                    if (referStyle) {
                        if (component.top > referStyle.top) {
                            if (component.left > referStyle.left) {
                                position = [-230, -200];
                            } else {
                                position = [200, -200];
                            }
                        } else {
                            if (component.left > referStyle.left) {
                                position = [-230, 200];
                            } else {
                                position = [200, 200];
                            }
                        }
                    }
                    const pointId = component.componentConfig.pointId;
                    let statistic = component.componentConfig.statisticsParams;
                    if (statisticParams && statisticParams.length) {
                        statistic = statisticParams;
                    }
                    const chartHtml = (
                        <PointDetailsChart
                            position={position}
                            key={component.id}
                            pointId={pointId}
                            style={styleObj}
                            chartType={chartType}
                            statisticParams={statistic}
                            url={url}
                            isShowNullValue={isShowNullValue}
                            animation={false}
                            data={metricSet}
                        />
                    );
                    chartOptions.push(chartHtml);
                } else if (component.componentType == 'PartPicture') {
                    const imgUrl = pathUtility.parseImgUrl(component.componentConfig.imageData);
                    const imgStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                    };
                    const imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle} />;
                    imgOptions.push(imgHtml);
                } else if (component.componentType == 'Line') {
                    const lineStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                    };
                    const lineHtml = <CanvasGlineChart key={component.id} style={lineStyle} data={component.componentConfig} />;
                    lineOptions.push(lineHtml);
                } else if (component.componentType == 'Note') {
                    const config = component.componentConfig;
                    const noteStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        fontSize: config.fontSize || 'inherit',
                        fontStyle: config.fontStyle || 0,
                        border: '1px solid #d9d9d9',
                        color: `rgba(${config.r},${config.g},${config.b},${config.a})`,
                    };
                    const text = config.text;
                    const noteHtml = <PointNoteBox key={component.id} style={noteStyle} text={text} fontName={config.fontName} />;
                    noteOptions.push(noteHtml);
                }
            });
        }
        return (
            <div>
                {chartOptions}
                {imgOptions}
                {lineOptions}
                {noteOptions}
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { components, statisticParams, chartType, metricSet, isShowNullValue, url } = nextProps;
        return (
            components != this.props.components ||
            statisticParams != this.props.statisticParams ||
            chartType != this.props.chartType ||
            metricSet != this.props.metricSet ||
            isShowNullValue != this.props.isShowNullValue ||
            url != this.props.url
        );
    }
}

export default reduxUtility.connectComponent({
    component: PointChartContentBox,
    stateProps: ['lang', 'reports'],
    actionProps: ['reportsListRequest'],
});
