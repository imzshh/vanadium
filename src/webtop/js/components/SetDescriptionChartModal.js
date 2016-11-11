/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Select,Checkbox,InputNumber,Radio,Input,message} from 'antd';

const Option = Select.Option;

import ChartDescriptionBox from './ChartDescriptionBox';
import TendencyChartDataRequestSetBox from './TendencyChartDataRequestSetBox';
import HistogramChartDataRequestSetBox from './HistogramChartDataRequestSetBox';
import ControlChartDataRequestSetBox from './ControlChartDataRequestSetBox';
import SkeletonChartDataRequestSetBox from './SkeletonChartDataRequestSetBox';
import QualificationRateChartDataRequestSetBox from './QualificationRateChartDataRequestSetBox';
import SixSigmaChartDataRequestSetBox from './SixSigmaChartDataRequestSetBox';
import CpCpkChartDataRequestSetBox from './CpCpkChartDataRequestSetBox';
import CiiChartDataRequestSetBox from './CiiChartDataRequestSetBox';
import ParetoChartDataRequestSetBox from './ParetoChartDataRequestSetBox';
import CorrelationTrendChartDataRequestSetBox from './CorrelationTrendChartDataRequestSetBox';

class SetDescriptionChartModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            modelId: undefined,
            chartType: 'tendency',
            chartData: null,
            chartSet: null,
            title: undefined
        };
    }

    render(){
        const {lang,visible,isEdit} = this.props;
        const {modelId,chartData,chartType,chartSet,title} = this.state;
        const parts = this.getPartsList();
        const loopOption = data => {
            if(!data){
                return [];
            }
            const optionsHtml = [];
            data.forEach(item => {
                optionsHtml.push(<Option key={item.key} value={item.key}>{item.name}</Option>);
            });
            return optionsHtml;
        };
        const chartTypes = [{
            key: 'tendency',
            name: lang.tendencyChart
        },{
            key: 'histogram',
            name: lang.histogramChart
        },{
            key: 'control',
            name: lang.controlChart
        },{
            key: 'skeleton',
            name: lang.skeletonChart
        },{
            key: 'qualificationRate',
            name: lang.percentageOfPassReport
        },{
            key: 'sixSigma',
            name: lang.sixSigmaReport
        },{
            key: 'cpCpk',
            name: lang.cpCpkReport
        },{
            key: 'cii',
            name: lang.ciiReport
        },{
            key: 'pareto',
            name: lang.paretoChart
        },{
            key: 'correlationTrendChart',
            name: lang.correlationTrendChart
        }];

        let setChartFormHtml = '';
        const params = {modelId};
        switch (chartType){
            case 'tendency':
                setChartFormHtml = <TendencyChartDataRequestSetBox params={params} onSubmit={this.handleGetTendencyChartData.bind(this)}/>;
                break;
            case 'histogram':
                setChartFormHtml = <HistogramChartDataRequestSetBox params={params} onSubmit={this.handleGetHistogramChartData.bind(this)}/>;
                break;
            case 'control':
                setChartFormHtml = <ControlChartDataRequestSetBox params={params} onSubmit={this.handleGetControlChartData.bind(this)}/>;
                break;
            case 'skeleton':
                setChartFormHtml = <SkeletonChartDataRequestSetBox params={params} onSubmit={this.handleGetSkeletonChartData.bind(this)}/>;
                break;
            case 'qualificationRate':
                setChartFormHtml = <QualificationRateChartDataRequestSetBox params={params} onSubmit={this.handleGetQualificationRateChartData.bind(this)}/>;
                break;
            case 'sixSigma':
                setChartFormHtml = <SixSigmaChartDataRequestSetBox params={params} onSubmit={this.handleGetSixSigmaChartData.bind(this)}/>;
                break;
            case 'cpCpk':
                setChartFormHtml = <CpCpkChartDataRequestSetBox params={params} onSubmit={this.handleGetCpCpkChartData.bind(this)}/>;
                break;
            case 'cii':
                setChartFormHtml = <CiiChartDataRequestSetBox params={params} onSubmit={this.handleGetCiiChartData.bind(this)}/>;
                break;
            case 'pareto':
                setChartFormHtml = <ParetoChartDataRequestSetBox params={params} onSubmit={this.handleGetParetoChartData.bind(this)}/>;
                break;
            case 'correlationTrendChart':
                setChartFormHtml = <CorrelationTrendChartDataRequestSetBox params={params} onSubmit={this.handleGetCorrelationTrendChartData.bind(this)}/>;
                break;
        }
        const titleHtml = <ul className="v-ul-inline-block">
            <li>
                <Input value={title} placeholder={lang.title} disabled={!isEdit} onChange={this.handleSetChartTitleChange.bind(this)}/>
            </li>
            {
                isEdit ? <li>
                    <Select value={chartType} placeholder={lang.chart} onChange={this.handleSelectChartChange.bind(this)} style={{width: '120px'}}>
                        {loopOption(chartTypes)}
                    </Select>
                </li> : ''
            }
            {
                isEdit ? <li>
                    <Select value={modelId} placeholder={lang.part} onChange={this.handleSelectPartIdChange.bind(this)} style={{width: '120px'}}>
                        {loopOption(parts)}
                    </Select>
                </li> : ''
            }
        </ul>;
        const footerBtn = <div className="v-toolbar">
            <Button type="primary" onClick={this.handleSettingChartOk.bind(this)}>{lang.ok}</Button>
            <Button onClick={this.handleSettingCancel.bind(this)}>{lang.cancel}</Button>
        </div>;

        return (
            <Modal title={titleHtml} visible={visible} footer={isEdit ? footerBtn : ''} width="650px" onCancel={this.handleSettingCancel.bind(this)}>
                {
                    isEdit ?
                        <div style={{paddingLeft: '16px'}}>
                            {setChartFormHtml}
                        </div> : ''
                }
                <ChartDescriptionBox data={{chartData}} chartSet={chartSet} animation={false}/>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        this.initComponent(data);
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps){
        const {data,visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.initComponent(data);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    initComponent(data){
        if(data){
            const {chartData,chartSet,title,modelId} = data;
            const {type} = chartSet || {};
            this.setState({
                chartType: type || 'tendency',
                chartSet: chartSet,
                title: title,
                modelId: modelId,
                chartData: chartData || null
            });
        }
    }

    handleSetChartTitleChange(e){
        this.setState({
            title: e.target.value
        });
    }

    handleGetTendencyChartData(data){
        let chartSet = {
            type: 'tendency',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet
        });
    }

    handleGetHistogramChartData(data){
        let chartSet = {
            type: 'histogram',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.histogram,
            chartSet: chartSet
        });
    }

    handleGetControlChartData(data){
        let chartSet = {
            type: 'control',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.controlCharts,
            chartSet: chartSet
        });
    }

    handleGetSkeletonChartData(data){
        let chartSet = {
            type: 'skeleton',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet
        });
    }

    handleGetQualificationRateChartData(data){
        let chartSet = {
            type: 'qualificationRate',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet
        });
    }

    handleGetSixSigmaChartData(data){
        let chartSet = {
            type: 'sixSigma',
            showXAxis: true,
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: {
                subChartsData: data.subChartsData,
                chartsData: data.chartsData
            },
            chartSet: chartSet
        });
    }

    handleGetCpCpkChartData(data){
        let chartSet = {
            type: 'cpCpk',
            showXAxis: true,
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.reportChartData,
            chartSet: chartSet
        });
    }

    handleGetCiiChartData(data){
        let chartSet = {
            type: 'cii',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.ciiStatistics,
            chartSet: chartSet
        });
    }

    handleGetParetoChartData(data){
        let chartSet = {
            type: 'pareto',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.paretoItems,
            chartSet: chartSet
        });
    }

    handleGetCorrelationTrendChartData(data){
        let chartSet = {
            type: 'correlationTrendChart',
            tooltip: true
        };
        if(data.chartSet){
            chartSet = Object.assign({},data.chartSet,chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet
        });
    }

    handleSelectChartChange(value){
        this.setState({
            chartType: value
        });
    }

    handleSelectPartIdChange(value){
        this.setState({
            modelId: value
        });
    }

    handleSettingChartOk(){
        const {onChange,onShowModal,data,lang} = this.props;
        const {chartData,title,modelId,chartSet,chartType} = this.state;
        if(!title){
            message.error(lang.titleNotNull);
            return;
        }
        if(onChange && chartData){
            let setData = {chartData,chartSet,title,modelId,chartType};
            if(data){
                setData = Object.assign({},data,setData);
            }
            onChange(setData);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    getPartsList(){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partsList = [];
        function trimParts(groups) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
               if(type == 'part'){
                    partsList.push({
                        key: id,
                        name: code
                    });
                    return;
                }
                if(subGroups){
                    trimParts(subGroups);
                }
            });
        }
        trimParts(groups);
        return partsList;
    }
}

export default reduxUtility.connectComponent({
    component: SetDescriptionChartModal,
    stateProps: [
        'lang',
        'groups'
    ],
    actionProps: [
        'setError'
    ]
});