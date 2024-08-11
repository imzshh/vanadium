/**
 * Created by benyue.liu on 2016/9/8.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Button, Radio, Checkbox, Input, Spin } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import * as metricSetApi from '../apis/metricSetApi';
import * as reportApi from '../apis/reportApi';
import SamplesSettingModal from '../components/SamplesSettingModal';
import StatisticParamsModal from '../components/StatisticParamsModal';
import TurnPageSetModal from '../components/TurnPageSetModal';
import RefreshSetModal from '../components/RefreshSetModal';
import PointChartContentBox from '../components/PointChartContentBox';
import base64 from 'base-64';
class ViewPointChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sampleSetModalVisible: false,
            statisticParamsVisible: false,
            turnPageSetModalVisible: false,
            refreshSetModalVisible: false,
            components: [],
            statisticParams: [],
            pointIds: [],
            reportName: '',
            chartType: 'bar',
            autoTurnPage: false,
            turnPageTimeInterval: 15,
            autoRefresh: false,
            refreshTimeInterval: 15,
            metricSet: null,
            isLoadingFlag: false,
            isShowNullValue: true,
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
        };
    }

    render() {
        const { lang } = this.props;
        const {
            components,
            chartType,
            sampleSetModalVisible,
            sampleSetData,
            metricSet,
            isShowNullValue,
            statisticParams,
            reportName,
            isLoadingFlag,
            statisticParamsVisible,
            turnPageSetModalVisible,
            autoTurnPage,
            turnPageTimeInterval,
            refreshSetModalVisible,
            autoRefresh,
            refreshTimeInterval,
        } = this.state;
        let url = this.getUrl();
        const radioOrCheckboxStyle = {
            display: 'inline-block',
            marginLeft: '8px',
        };
        if (isLoadingFlag) {
            return (
                <div className="v-init-loading">
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            );
        }
        return (
            <div>
                <div className="v-pointchart-content-top-tool">
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li>
                            <Input value={reportName} disabled={true} />
                        </li>
                        <li className="v-toolbar">
                            <Button.Group>
                                <Button onClick={this.handlePageUp.bind(this)}>{lang.previousPage}</Button>
                                <Button onClick={this.handlePageDown.bind(this)}>{lang.nextPage}</Button>
                            </Button.Group>
                            <Button onClick={this.handleShowTurnPageSetModal.bind(this)}>{lang.turnPageSet}</Button>
                            <Button onClick={this.handleShowRefreshSetModal.bind(this)}>{lang.refreshSet}</Button>
                            <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                            <Button onClick={this.handleShowStatisticParamsModal.bind(this)}>{lang.statisticParams}</Button>
                            <Button onClick={this.handleExportPointChart.bind(this)}>{lang.export}</Button>
                            <RadioGroup value={chartType} style={radioOrCheckboxStyle} onChange={this.handleChartSwitchClick.bind(this)}>
                                <RadioButton key="line" value="line">
                                    {lang.line}
                                </RadioButton>
                                <RadioButton key="bar" value="bar">
                                    {lang.bar}
                                </RadioButton>
                            </RadioGroup>
                            <Checkbox style={radioOrCheckboxStyle} defaultChecked={isShowNullValue} onChange={this.handleShowNullValueChanged.bind(this)}>
                                {lang.isShowNullValue}
                            </Checkbox>
                            <SamplesSettingModal
                                title={lang.changeSamplesSetting}
                                data={sampleSetData}
                                visible={sampleSetModalVisible}
                                showContent={false}
                                onQuery={this.getSampleSetFormData.bind(this)}
                                onShowModal={this.handleHideSampleSetModal.bind(this)}
                            />
                            <StatisticParamsModal
                                visible={statisticParamsVisible}
                                onHide={this.handleHideStatisticParamsModal.bind(this)}
                                data={statisticParams}
                                onChange={this.handleGetTableSelectedValue.bind(this)}
                            />
                            <TurnPageSetModal
                                visible={turnPageSetModalVisible}
                                isAuto={autoTurnPage}
                                second={turnPageTimeInterval}
                                onIsShowModal={this.handleShowOrHideTurnPageSetModal.bind(this)}
                                onChange={this.handleGetTurnPageSetChangeValue.bind(this)}
                            />
                            <RefreshSetModal
                                visible={refreshSetModalVisible}
                                isAuto={autoRefresh}
                                second={refreshTimeInterval}
                                onIsShowModal={this.handleShowOrHideRefreshSettModal.bind(this)}
                                onChange={this.handleGetRefreshSetChangeValue.bind(this)}
                            />
                        </li>
                    </ul>
                </div>
                <div className="v-pointchart-content-chart">
                    <PointChartContentBox
                        components={components}
                        url={url}
                        statisticParams={statisticParams}
                        chartType={chartType}
                        metricSet={metricSet}
                        isShowNullValue={isShowNullValue}
                    />
                </div>
            </div>
        );
    }

    componentWillMount() {
        let data = webtop.getLocalStorageItem('sampleSetting');
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (data) {
            data = webtop.jsonParse(data);
            this.setState({
                sampleSetData: data,
            });
        }
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            let isShowNullValue = pageParams.isShowNullValue;
            if (isShowNullValue == undefined) {
                isShowNullValue = true;
            }
            this.setState({
                chartType: pageParams.chartType || 'bar',
                autoTurnPage: pageParams.autoTurnPage || false,
                turnPageTimeInterval: pageParams.turnPageTimeInterval || 15,
                isShowNullValue: isShowNullValue,
                statisticParams: pageParams.statisticParams || [],
                autoRefresh: pageParams.autoRefresh || false,
                refreshTimeInterval: pageParams.refreshTimeInterval || 15,
            });
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { autoTurnPage, turnPageTimeInterval, autoRefresh, refreshTimeInterval } = this.state;
        const { reportId } = this.props.params;
        if (reportId) {
            this.getPointsChartDataRequest();
            if (autoTurnPage) {
                this.turnPageByAuto(autoTurnPage, turnPageTimeInterval);
            }
        }
        if (autoRefresh) {
            this.refreshPageByAuto(autoRefresh, refreshTimeInterval);
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { reportId, partId } = this.props.params;
        const { autoTurnPage, turnPageTimeInterval } = this.state;
        if (reportId != nextProps.params.reportId) {
            if (reportId) {
                this.getPointsChartDataRequest();
                if (autoTurnPage) {
                    this.turnPageByAuto(autoTurnPage, turnPageTimeInterval);
                }
            }
        }
        if (partId != nextProps.params.partId) {
            this.setState({
                components: [],
                pointIds: [],
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
        if (this.autoRefreshFlag) {
            clearInterval(this.autoRefreshFlag);
        }
        if (this.autoTurnPageFlag) {
            clearInterval(this.autoTurnPageFlag);
        }
    }

    getUrl() {
        const { partId, regionId } = this.props.params;
        let url = '/parts';
        if (partId) {
            url = url + `/${partId}`;
        }
        if (regionId) {
            url = url + `/regions/${regionId}`;
        }
        return url;
    }

    handleExportPointChart() {
        const { reportId, partId, regionId } = this.props.params;
        const { sampleSetData, chartType, statisticParams, isShowNullValue } = this.state;
        const options = {
            partId: partId,
            regionId: regionId,
            sampleSetData: sampleSetData,
            chartType: chartType,
            statisticParams: statisticParams,
            isShowNullValue: isShowNullValue,
        };

        if (reportId) {
            const http = location.protocol;
            const host = location.host;
            let url = `/app/#/exportReports/pointChartReport/${reportId}/options/${base64.encode(JSON.stringify(options))}`;
            if (host) {
                url = `${host}` + url;
                if (http) {
                    url = `${http}//` + url;
                }
            }
            let path = `/export/pdf?url=${encodeURIComponent(url)}`;
            if (host) {
                path = `${host}` + path;
                if (http) {
                    path = `${http}//` + path;
                }
            }
            location.href = path;
        }
    }

    handlePageUp() {
        this.handleAutoTurnPage('up');
    }

    handlePageDown() {
        this.handleAutoTurnPage('down');
    }

    handleAutoTurnPage(turnPage) {
        const { dimensionsReports } = this.props;
        const { reportId } = this.props.params;
        let pageNum = 0;
        if (dimensionsReports) {
            let listLength = dimensionsReports.length;
            dimensionsReports.forEach((list, index) => {
                if (list.id == reportId) {
                    pageNum = index;
                }
            });
            let key = dimensionsReports[0].id;
            if (pageNum < listLength - 1) {
                if (turnPage == 'up') {
                    if (pageNum <= 0) {
                        key = dimensionsReports[listLength - 1].id;
                    } else {
                        key = dimensionsReports[pageNum - 1].id;
                    }
                } else if (turnPage == 'down') {
                    key = dimensionsReports[pageNum + 1].id;
                }
            }
            let url = this.getUrl() + `/pointChart/${key}`;
            this.context.router.push(url);
        }
    }

    handleShowTurnPageSetModal() {
        this.setState({
            turnPageSetModalVisible: true,
        });
    }

    handleShowOrHideTurnPageSetModal(visible) {
        this.setState({
            turnPageSetModalVisible: visible,
        });
    }

    handleGetTurnPageSetChangeValue(values) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoTurnPage = values.isAuto;
            pageParams.turnPageTimeInterval = values.second;
        } else {
            pageParams = {
                autoTurnPage: values.isAuto,
                turnPageTimeInterval: values.second,
            };
        }
        webtop.setLocalStorageItem('pointChartPage', JSON.stringify(pageParams));
        if (!values.isAuto && this.autoTurnPageFlag) {
            clearInterval(this.autoTurnPageFlag);
            this.autoTurnPageFlag = undefined;
        }
        this.turnPageByAuto(values.isAuto, values.second);
    }

    turnPageByAuto(isAuto, second) {
        if (isAuto && !this.autoTurnPageFlag) {
            let autoTurnPageTime = parseInt(second, 10) * 1000;
            this.autoTurnPageFlag = setInterval(() => this.handleAutoTurnPage('down'), autoTurnPageTime);
        }
    }

    handleShowRefreshSetModal() {
        this.setState({
            refreshSetModalVisible: true,
        });
    }

    handleShowOrHideRefreshSettModal(visible) {
        this.setState({
            refreshSetModalVisible: visible,
        });
    }

    handleGetRefreshSetChangeValue(values) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoRefresh = values.isAuto;
            pageParams.refreshTimeInterval = values.second;
        } else {
            pageParams = {
                autoRefresh: values.isAuto,
                refreshTimeInterval: values.second,
            };
        }
        webtop.setLocalStorageItem('pointChartPage', JSON.stringify(pageParams));
        if (!values.isAuto && this.autoRefreshFlag) {
            clearInterval(this.autoRefreshFlag);
            this.autoRefreshFlag = undefined;
        }
        this.refreshPageByAuto(values.isAuto, values.second);
    }

    refreshPageByAuto(isAuto, second) {
        const { reportId } = this.props.params;
        if (isAuto && !this.autoRefreshFlag) {
            let autoRefreshTime = parseInt(second, 10) * 1000;
            this.autoRefreshFlag = setInterval(() => this.getPointsChartDataRequest(), autoRefreshTime);
        }
    }

    handleShowStatisticParamsModal() {
        this.setState({
            statisticParamsVisible: true,
        });
    }

    handleHideStatisticParamsModal() {
        this.setState({
            statisticParamsVisible: false,
        });
    }

    handleGetTableSelectedValue(keys) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            pageParams.statisticParams = keys;
        } else {
            pageParams = {
                statisticParams: keys,
            };
        }
        webtop.setLocalStorageItem('pointChartPage', JSON.stringify(pageParams));
        this.setState({
            statisticParams: keys,
            statisticParamsVisible: false,
        });
    }

    handleShowNullValueChanged(e) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            pageParams.isShowNullValue = e.target.checked;
        } else {
            pageParams = {
                isShowNullValue: e.target.checked,
            };
        }
        webtop.setLocalStorageItem('pointChartPage', JSON.stringify(pageParams));
        this.setState({
            isShowNullValue: e.target.checked,
        });
    }

    handleShowSampleSetModal() {
        this.setState({
            sampleSetModalVisible: true,
        });
    }

    handleHideSampleSetModal(visible) {
        this.setState({
            sampleSetModalVisible: visible,
        });
    }

    getSampleSetFormData(values) {
        const { pointIds } = this.state;
        this.setState({
            sampleSetData: values,
        });
        this.getMetricSetDataRequest(values, pointIds);
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    handleChartSwitchClick(e) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if (pageParams) {
            pageParams = webtop.jsonParse(pageParams);
            pageParams.chartType = e.target.value;
        } else {
            pageParams = {
                chartType: e.target.value,
            };
        }
        webtop.setLocalStorageItem('pointChartPage', JSON.stringify(pageParams));
        this.setState({
            chartType: e.target.value,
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

    getPointsChartDataRequest() {
        const { reportId } = this.props.params;
        let pointIds = [];
        reportApi
            .getReportById(reportId)
            .then(({ request, body }) => {
                if (body.report.detail) {
                    let components = body.report.detail.components;
                    pointIds = this.getPointIds(components);
                    if (this.isMountedFlag) {
                        this.setState({
                            components: body.report.detail.components,
                            pointIds: pointIds,
                            reportName: body.report.name,
                        });
                    }
                }
            })
            .then(() => {
                const { sampleSetData } = this.state;
                this.getMetricSetDataRequest(sampleSetData, pointIds);
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    getMetricSetDataRequest(sample, pointIds) {
        if (!pointIds || !pointIds.length) {
            return;
        }
        this.setState(
            {
                isLoadingFlag: true,
            },
            () => {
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
                        if (this.isMountedFlag) {
                            this.setState({
                                metricSet: body.metricSet,
                                isLoadingFlag: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingFlag: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

ViewPointChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ViewPointChartPage,
    stateProps: ['lang', 'appState', 'dimensionsReports'],
    actionProps: ['setError'],
});
