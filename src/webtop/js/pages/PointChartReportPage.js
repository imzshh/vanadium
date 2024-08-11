/**
 * Created by benyue.liu on 2016/9/21.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Button, Radio, Checkbox, Input, message } from 'antd';
import * as metricSetApi from '../apis/metricSetApi';
import * as reportApi from '../apis/reportApi';
import PointChartContentBox from '../components/PointChartContentBox';
import base64 from 'base-64';
window.dataLoadOverFlag = false;
class PointChartReportPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            components: [],
            reportName: '',
            metricSet: null,
        };
    }

    render() {
        const { metricSet, components, reportName } = this.state;
        const { appState } = this.props;
        const userSettings = (appState && appState.userSettings) || [];
        const { options } = this.props.params;
        let data = {};
        if (options) {
            data = JSON.parse(base64.decode(options));
        }
        const divStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
        };
        const titleStyle = {
            position: 'absolute',
            top: '10px',
            left: 0,
            height: '30px',
            fontSize: '18px',
            lineHeight: '30px',
            width: '100%',
            paddingLeft: '10px',
        };
        const contentStyle = {
            position: 'absolute',
            top: '40px',
            left: 0,
            right: 0,
            bottom: 0,
        };
        return (
            <div style={divStyle}>
                <div style={titleStyle}>{reportName}</div>
                <div style={contentStyle}>
                    <PointChartContentBox
                        components={components}
                        statisticParams={data.statisticParams}
                        chartType={data.chartType}
                        settings={userSettings}
                        metricSet={metricSet}
                        isShowNullValue={data.isShowNullValue}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { reportId } = this.props.params;
        this.getPointsChartDataRequest(reportId);
    }

    getPointsChartDataRequest(reportId) {
        let pointIds = [];
        reportApi
            .getReportById(reportId)
            .then(({ request, body }) => {
                if (body.report.detail) {
                    let components = body.report.detail.components;
                    pointIds = this.getPointIds(components);
                    this.setState({
                        components: body.report.detail.components,
                        reportName: body.report.name,
                    });
                }
            })
            .then(() => {
                let sampleSetData = {};
                const { options } = this.props.params;
                if (options) {
                    const data = JSON.parse(base64.decode(options));
                    sampleSetData = data.sampleSetData;
                }
                this.getMetricSetDataRequest(sampleSetData, pointIds);
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    getPointIds(components) {
        let pointIds = [];
        if (components) {
            components.forEach((component) => {
                if (component.componentType == 'PointStatusInfo') {
                    if (component.componentConfig.pointId || component.componentConfig.pointId == 0) {
                        pointIds.push(component.componentConfig.pointId);
                    }
                }
            });
        }
        return pointIds;
    }

    getMetricSetDataRequest(sample, pointIds) {
        const { lang } = this.props;
        if (!pointIds || !pointIds.length) {
            message.error(lang.noPointSelect);
            return;
        }
        let options = {
            timeFrom: sample.timeFrom,
            timeTo: sample.timeTo,
            codes: sample.codes,
            limit: sample.limit,
            dimensionIds: pointIds,
            includeDimensionStatistic: true,
        };
        metricSetApi
            .getMetricSet(options)
            .then(({ request, body }) => {
                this.setState({
                    metricSet: body.metricSet,
                });
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: PointChartReportPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
