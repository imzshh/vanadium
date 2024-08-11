/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import * as objectUtility from '../utilities/objectUtility';

import LoadingControl from 'LoadingControl';
import ParetoChart from '../components/ParetoChart';
import SamplesSettingCard from '../components/SamplesSettingCard';
import RegionSelectCard from '../components/RegionSelectCard';
import StatisticTypeSettingCard from '../components/StatisticTypeSettingCard';
import { Card, Form, Button, InputNumber, Radio, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import * as paretoApi from '../apis/paretoApi';
import * as userSettingApi from '../apis/userSettingApi';

class ParetoPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            chartType: 'Average',
            displayLine: 5,
            avgLine: 0.2,
            rangeLine: 0.2,
            sigmaLine: 0.2,
            sixSigmaLine: 1.33,
            cpLine: 3,
            cpkLine: 3,
            specLine: 0,
            orderByDesc: true,
            paretoItems: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { regionId, partId } = this.props.params;
        const {
            sampleFormData,
            chartType,
            orderByDesc,
            displayLine,
            avgLine,
            rangeLine,
            sigmaLine,
            sixSigmaLine,
            cpLine,
            cpkLine,
            specLine,
            isLoading,
            selectedRegionId,
            paretoItems,
        } = this.state;
        let data = {
            chartType: chartType,
            orderByDesc: orderByDesc,
        };
        const { parts, setError, getModelDetailRequest } = this.props;
        const model = parts && partId && parts.getById(partId);
        let regions;
        if (model) {
            regions = model.get('regions');
            if (!regions) {
                getModelDetailRequest({ modelId: partId });
            }
        }

        let statisticTypeName = '';
        let baseLine = '';
        if (chartType == 'Average') {
            statisticTypeName = lang.average;
            baseLine = avgLine;
        } else if (chartType == 'Range') {
            statisticTypeName = lang.range;
            baseLine = rangeLine;
        } else if (chartType == 'Sigma') {
            statisticTypeName = lang.sigma;
            baseLine = sigmaLine;
        } else if (chartType == 'SixSigma') {
            statisticTypeName = lang.sixSigma;
            baseLine = sixSigmaLine;
        } else if (chartType == 'CP') {
            statisticTypeName = lang.cpValue;
            baseLine = cpLine;
        } else if (chartType == 'PP') {
            statisticTypeName = lang.ppValue;
            baseLine = cpLine;
        } else if (chartType == 'CPK') {
            statisticTypeName = lang.cpkValue;
            baseLine = cpkLine;
        } else if (chartType == 'PPK') {
            statisticTypeName = lang.ppkValue;
            baseLine = cpkLine;
        } else if (chartType == 'SPEC') {
            statisticTypeName = lang.percentageOfPass;
            baseLine = specLine;
        }

        let splitValue = null;
        if (paretoItems) {
            let notNullValues = [];
            paretoItems.forEach((item) => {
                if (item.value !== null) {
                    let value = objectUtility.toFixed(item.value, 2);
                    notNullValues.push(value);
                }
            });
            let totalCount = notNullValues.length;
            let splitIndex = Math.round((totalCount * displayLine) / 100);

            if (splitIndex <= totalCount - 1) {
                splitValue = notNullValues[splitIndex];
            }
        }

        const layoutFormat = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        let paretoSetting = {
            avgLine: avgLine,
            rangeLine: rangeLine,
            sigmaLine: sigmaLine,
            sixSigmaLine: sixSigmaLine,
            cpLine: cpLine,
            cpkLine: cpkLine,
            ppLine: cpLine,
            ppkLine: cpkLine,
            specLine: specLine,
            displayLine: displayLine,
            statisticType: chartType,
        };

        const exportUrl = `/export/dimensionPareto?limit=${sampleFormData.limit}&timeFrom=${sampleFormData.timeFrom}
                        &timeTo=${sampleFormData.timeTo}&codes=${sampleFormData.codes}&regionId=${selectedRegionId}&modelId=${partId}
                        &orderByDesc=${orderByDesc}&sigmaLine=${sigmaLine}&sixSigmaLine=${sixSigmaLine}&cpLine=${cpLine}
                        &cpkLine=${cpkLine}&displayline=${displayLine}&avgLine=${avgLine}&rangeLine=${rangeLine}&statType=${chartType}`;

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <StatisticTypeSettingCard data={data} onChange={this.getStatisticTypeValue.bind(this)} />
                    <RegionSelectCard regions={regions} selectedRegionId={selectedRegionId} onChange={this.handleSelectedRegionIdChange.bind(this)} />
                    <Card title={lang.baseLine}>
                        <Form horizontal>
                            <Form.Item label={lang.verticalLine} {...layoutFormat}>
                                <InputNumber value={displayLine} onChange={this.handleDisplayLineChange.bind(this)} />
                                <span className="paretoPageInputNumber">%</span>
                            </Form.Item>
                            <Form.Item label={lang.baseLine} {...layoutFormat}>
                                <InputNumber value={baseLine} step={0.01} onChange={this.handleBaseLineChange.bind(this)} />
                            </Form.Item>
                        </Form>
                    </Card>
                    <Card title={lang.orderMode}>
                        <div className="v-text-center">
                            <RadioGroup value={orderByDesc} onChange={this.getSortTypeValue.bind(this)}>
                                <RadioButton key="asc" value={false}>
                                    {lang.asc}
                                </RadioButton>
                                <RadioButton key="desc" value={true}>
                                    {lang.desc}
                                </RadioButton>
                            </RadioGroup>
                        </div>
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryParetoData.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        <Card title={<div></div>} extra={<a href={exportUrl}>{lang.export}</a>}>
                            <ParetoChart chartData={paretoItems} chartSet={paretoSetting} animation={false} />
                            <div style={{ paddingLeft: '40px' }}>{splitValue === null ? '' : `${displayLine}% ${statisticTypeName}: ${splitValue}`}</div>
                        </Card>
                    )}
                </div>
            </div>
        );
    }

    componentWillMount() {
        let sampleFormData = webtop.getLocalStorageItem('paretoSampleSetting');
        let paretoCacheParams = webtop.getLocalStorageItem('paretoPage');
        if (sampleFormData) {
            sampleFormData = webtop.jsonParse(sampleFormData);
            this.setState({
                sampleFormData: sampleFormData,
            });
        }
        if (paretoCacheParams) {
            const { chartType, orderByDesc, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine, displayLine } =
                webtop.jsonParse(paretoCacheParams) || {};
            this.setState({
                chartType: chartType,
                orderByDesc: orderByDesc,
                avgLine: avgLine || 1,
                rangeLine: rangeLine || 2,
                sigmaLine: sigmaLine || 0.2,
                sixSigmaLine: sixSigmaLine || 1.33,
                cpLine: cpLine || 3,
                cpkLine: cpkLine || 3,
                specLine: specLine || 0,
                displayLine: displayLine || 5,
            });
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const options = this.setRequestParams();
        options && this.getParetoData(options);
    }

    componentDidUpdate(nextProps) {
        const { partId } = this.props.params;
        if (partId != nextProps.params.partId) {
            this.setState(
                {
                    selectedRegionId: null,
                },
                () => {
                    const options = this.setRequestParams();
                    options && this.getParetoData(options);
                },
            );
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleDisplayLineChange(value) {
        this.setState({
            displayLine: value,
        });
    }

    handleBaseLineChange(value) {
        const { chartType } = this.state;
        if (chartType == 'Average') {
            this.setState({
                avgLine: value,
            });
        } else if (chartType == 'Range') {
            this.setState({
                rangeLine: value,
            });
        } else if (chartType == 'Sigma') {
            this.setState({
                sigmaLine: value,
            });
        } else if (chartType == 'SixSigma') {
            this.setState({
                sixSigmaLine: value,
            });
        } else if (chartType == 'CP' || chartType == 'PP') {
            this.setState({
                cpLine: value,
            });
        } else if (chartType == 'CPK' || chartType == 'PPK') {
            this.setState({
                cpkLine: value,
            });
        } else if (chartType == 'SPEC') {
            this.setState({
                specLine: value,
            });
        }
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleFormData: values,
        });
        webtop.setLocalStorageItem('paretoSampleSetting', JSON.stringify(values));
    }
    getStatisticTypeValue(e) {
        this.setState({
            chartType: e.target.value,
        });
    }

    handleSelectedRegionIdChange(value) {
        this.setState({
            selectedRegionId: value,
        });
    }

    getSortTypeValue(e) {
        this.setState({
            orderByDesc: e.target.value,
        });
    }

    handleQueryParetoData() {
        const { chartType, orderByDesc, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine, displayLine } = this.state;
        let data = {
            chartType: chartType,
            orderByDesc: orderByDesc,
            avgLine: avgLine == undefined ? 1 : avgLine,
            rangeLine: rangeLine == undefined ? 2 : rangeLine,
            sigmaLine: sigmaLine == undefined ? 0.2 : sigmaLine,
            sixSigmaLine: sixSigmaLine == undefined ? 1.33 : sixSigmaLine,
            cpLine: cpLine == undefined ? 3 : cpLine,
            cpkLine: cpkLine == undefined ? 3 : cpkLine,
            specLine: specLine == undefined ? 0 : specLine,
            displayLine: displayLine == undefined ? 5 : displayLine,
        };
        this.saveUserSettingData(data);
        webtop.setLocalStorageItem('paretoPage', JSON.stringify(data));
        const options = this.setRequestParams();
        options && this.getParetoData(options);
    }

    saveUserSettingData(data) {
        let options = [];
        options.push({ name: 'avgLine', value: data.avgLine });
        options.push({ name: 'rangeLine', value: data.rangeLine });
        options.push({ name: 'sigmaLine', value: data.sigmaLine });
        options.push({ name: 'sixSigmaLine', value: data.sixSigmaLine });
        options.push({ name: 'cpLine', value: data.cpLine });
        options.push({ name: 'cpkLine', value: data.cpkLine });
        options.push({ name: 'displayLine', value: data.displayLine });
        options.push({ name: 'specLine', value: data.specLine });
        userSettingApi
            .saveUserSettings({ userSettings: options })
            .then(() => {})
            .catch((err) => {
                this.props.setError(err);
            });
    }

    getParetoData(options) {
        if (this.state.isLoading) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                paretoApi
                    .getParetoReport(options)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                paretoItems: body.paretoItems,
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
            },
        );
    }

    setRequestParams() {
        const { partId } = this.props.params;
        if (!partId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return null;
        }
        const { sampleFormData, chartType, orderByDesc, selectedRegionId } = this.state;
        return {
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            orderByDesc: orderByDesc,
            statType: chartType,
            modelId: partId,
            regionId: selectedRegionId,
        };
    }
}

export default reduxUtility.connectComponent({
    component: ParetoPage,
    stateProps: ['parts', 'lang'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
