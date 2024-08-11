/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as webtop from '../utilities/webtopUtility';

import RegionSelectCard from '../components/RegionSelectCard';
import CiiChart from '../components/CiiChart';
import LoadingControl from 'LoadingControl';
import ParetoChart from '../components/ParetoChart';
import moment from 'moment';
import { Form, Card, DatePicker, Button, InputNumber, Radio, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

import * as ciiApi from '../apis/ciiApi';

function getUserSettingValue(userSettings, settingName, defaultValue) {
    if (!userSettings) {
        return null;
    }
    const setting = userSettings[settingName];
    if (!setting) {
        return defaultValue;
    }

    const value = setting.value;
    if (typeUtility.isUndefined(value)) {
        return defaultValue;
    }
    return value;
}

class CIIPage extends Component {
    constructor(props) {
        super(props);
        let ciiCacheParams = webtop.getLocalStorageItem('ciiPage');
        const { period, measuredAtTo, measuredAtFrom, targetLineValue } = (ciiCacheParams && webtop.jsonParse(ciiCacheParams)) || {};
        this.state = {
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            period: period || 1,
            ciiStatistics: null,
            paretoItems: null,
            displayLine: null,
            targetLineValue: targetLineValue || 3,
            isLoading: false,
            paretoItemsIsLoading: false,
            selectedRegionId: null,
        };
    }

    render() {
        const { parts, lang, appState, displayLine, getModelDetailRequest } = this.props;
        const { partId } = this.props.params;
        const userSettings = appState.userSettings;
        const { measuredAtFrom, measuredAtTo, targetLineValue, ciiStatistics, period, isLoading, paretoItems, paretoItemsIsLoading, selectedRegionId } =
            this.state;
        const model = parts && partId && parts.getById(partId);

        let regions;
        if (model) {
            regions = model.get('regions');
        }

        let paretoSetting = {
            sigmaLine: getUserSettingValue(userSettings, 'sigmaLine', 0.2),
            sixSigmaLine: getUserSettingValue(userSettings, 'sixSigmaLine', 1.33),
            cpLine: getUserSettingValue(userSettings, 'cpLine', 3),
            cpkLine: getUserSettingValue(userSettings, 'cpkLine', 3),
            displayLine: getUserSettingValue(userSettings, 'displayLine', 5),
            specLine: getUserSettingValue(userSettings, 'specLine', 0),
            statisticType: 'SixSigma',
            orderByDesc: 'true',
            targetLineValue: targetLineValue,
            isShowCii: true,
        };
        if (displayLine) {
            paretoSetting = {
                displayLine: displayLine,
                targetLineValue: targetLineValue,
                isShowCii: true,
            };
        }

        const chartStyle = {
            height: 'calc((100vh - 310px)/2)',
            minHeight: 200,
        };
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15 },
        };

        const ciiCardTitleHtml = (
            <div>
                {lang.targetLine} : <InputNumber min={0} max={100} value={targetLineValue} onChange={this.onTargetLineValueChanged.bind(this)} step={0.01} />
            </div>
        );
        const exportUrl = `/export/CiiExport?PartId=${partId}&Period=${period}&TargetLine=${targetLineValue}
                         &MeasuredAtFrom=${measuredAtFrom}&MeasuredAtTo=${measuredAtTo}`;
        const ciiCardButtonHtml = <a href={exportUrl}>{lang.export}</a>;

        const dateFormat = 'YYYY/MM/DD HH:mm:ss';

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <Card title={lang.reportType}>
                        <div className="v-text-center">
                            <RadioGroup value={period} onChange={this.handleRadioChanged.bind(this)}>
                                <RadioButton key="a" value={1}>
                                    {lang.hourly}
                                </RadioButton>
                                <RadioButton key="b" value={2}>
                                    {lang.daily}
                                </RadioButton>
                                <RadioButton key="c" value={4}>
                                    {lang.weekly}
                                </RadioButton>
                                <RadioButton key="d" value={8}>
                                    {lang.monthly}
                                </RadioButton>
                            </RadioGroup>
                        </div>
                    </Card>
                    <Card title={lang.timeScope}>
                        <Form horizontal>
                            <FormItem label={lang.startTime} {...formItemLayout}>
                                <DatePicker
                                    showTime
                                    format={dateFormat}
                                    onChange={this.handleTimeFromChanged.bind(this)}
                                    value={measuredAtFrom ? moment(measuredAtFrom, dateFormat) : null}
                                />
                            </FormItem>
                            <FormItem label={lang.endTime} {...formItemLayout}>
                                <DatePicker
                                    showTime
                                    format={dateFormat}
                                    onChange={this.handleTimeToChanged.bind(this)}
                                    value={measuredAtTo ? moment(measuredAtTo, dateFormat) : null}
                                />
                            </FormItem>
                        </Form>
                    </Card>
                    <RegionSelectCard regions={regions} selectedRegionId={selectedRegionId} onChange={this.handleSelectedRegionIdChange.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleQueryCii.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                {isLoading ? (
                    <div className="v-part-chart-container">
                        <LoadingControl isLoading={isLoading} />
                    </div>
                ) : (
                    <div className="v-part-chart-container">
                        {/* <Card title={ciiCardTitleHtml} extra={ciiCardButtonHtml}> */}
                        <Card title={ciiCardTitleHtml}>
                            <CiiChart
                                chartData={ciiStatistics}
                                animation={false}
                                style={chartStyle}
                                chartSet={{ targetLineValue: targetLineValue }}
                                getClickedStatisticBeginTime={this.getClickedStatisticBeginTime.bind(this)}
                            />
                        </Card>
                        <Card title={lang.paretoChart} style={{ marginTop: '8px' }}>
                            {paretoItemsIsLoading ? (
                                <div style={chartStyle}>
                                    <LoadingControl isLoading={paretoItemsIsLoading} />
                                </div>
                            ) : (
                                <ParetoChart chartData={paretoItems} style={chartStyle} chartSet={paretoSetting} />
                            )}
                        </Card>
                    </div>
                )}
            </div>
        );
    }

    handleSelectedRegionIdChange(value) {
        this.setState({
            selectedRegionId: value,
        });
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.loadRegions();
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevProps.params.partId != this.props.params.partId) {
            this.setState({
                selectedRegionId: null,
            });

            this.loadRegions();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    loadRegions() {
        const { parts, params, getModelDetailRequest } = this.props;
        const { partId } = params;
        const model = parts && partId && parts.getById(partId);

        let regions;
        if (model) {
            regions = model.get('regions');
            if (!regions) {
                getModelDetailRequest({ modelId: partId });
            }
        }
    }

    getClickedStatisticBeginTime(data) {
        const { partId } = this.props.params;
        const { period, paretoItemsIsLoading, selectedRegionId } = this.state;
        if (paretoItemsIsLoading) {
            return;
        }
        const options = {
            modelId: partId,
            statisticPeriodType: period,
            beginTime: data.name,
        };
        if (selectedRegionId) {
            options.regionId = selectedRegionId;
        }
        this.setState(
            {
                paretoItemsIsLoading: true,
            },
            () => {
                this.ciiItemDetailRequest(options);
            },
        );
    }

    onTargetLineValueChanged(value) {
        this.setState({
            targetLineValue: value,
        });
    }

    handleRadioChanged(e) {
        this.setState({
            period: e.target.value,
        });
    }

    handleTimeFromChanged(value, dateStr) {
        this.setState({
            measuredAtFrom: dateStr,
        });
    }

    handleTimeToChanged(value, dateStr) {
        this.setState({
            measuredAtTo: dateStr,
        });
    }

    handleQueryCii() {
        const { period, measuredAtFrom, measuredAtTo, targetLineValue, selectedRegionId } = this.state;
        let data = {
            period: period,
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            targetLineValue: targetLineValue,
        };
        if (selectedRegionId) {
            data.regionId = selectedRegionId;
        }
        webtop.setLocalStorageItem('ciiPage', JSON.stringify(data));
        this.handleQueryCiiData();
    }

    handleQueryCiiData() {
        if (this.state.isLoading) {
            return false;
        }
        const options = this._handleQuery();
        console.log('options', options);
        if (!options) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.ciiReportDataRequest(options);
            },
        );
    }

    ciiReportDataRequest(options) {
        ciiApi
            .getCiiReport(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        ciiStatistics: body.statistics,
                        paretoItems: null,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    ciiItemDetailRequest(options) {
        ciiApi
            .getCiiItemDetail(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        paretoItems: body.paretoItems,
                        paretoItemsIsLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        paretoItemsIsLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    _handleQuery() {
        const { lang } = this.props;
        const { partId } = this.props.params;
        const { period, measuredAtFrom, measuredAtTo, selectedRegionId } = this.state;
        if (!measuredAtFrom || !measuredAtFrom) {
            message.error(lang.inputTimeFirst);
            return null;
        }
        let data = {
            statisticPeriodType: period,
            modelId: partId,
            timeFrom: measuredAtFrom,
            timeTo: measuredAtTo,
        };
        if (selectedRegionId) {
            data.regionId = selectedRegionId;
        }
        return data;
    }
}

export default reduxUtility.connectComponent({
    component: CIIPage,
    stateProps: ['appState', 'lang', 'parts'],
    actionProps: ['getModelDetailRequest', 'setError'],
});
