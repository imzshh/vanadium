/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,Table,message} from 'antd';

const RadioGroup = Radio.Group;

import PartsSwitch from '../components/PartsSwitch';
import SamplesSettingCard from '../components/SamplesSettingCard';
import SamplesSettingModal from '../components/SamplesSettingModal';

import * as correlationApi from '../apis/correlationApi';

class CrossCorrelationPartsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            thisSampleModalVisible: false,
            compareSampleModalVisible: false,
            sampleSelectedRowKeys: [],
            pointSelectedRowKeys: [],
            dimensionId: null,
            thisSampleData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            compareSampleData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        }
    }

    render(){

        const {lang} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        const {thisSampleData,thisSampleModalVisible,compareSampleModalVisible,compareSampleData,sampleSelectedRowKeys,pointSelectedRowKeys} = this.state;
        const sampleColumns = [{
            title: lang.sampleOfPartOne,
            dataIndex: 'sampleOfPartOne'
        },{
            title: lang.sampleOfPartTwo,
            dataIndex: 'sampleOfPartTwo'
        }];
        const sampleDataSource = [{
            key: 1,
            sampleOfPartOne: 'rrrrrr',
            sampleOfPartTwo: 'uuuuuuu'
        },{
            key: 2,
            sampleOfPartOne: '55',
            sampleOfPartTwo: '666'
        },{
            key: 3,
            sampleOfPartOne: '7777',
            sampleOfPartTwo: '88888888'
        }];
        const sampleRowSelection = {
            selectedRowKeys: sampleSelectedRowKeys,
            onChange: this.getSampleIdsList.bind(this)
        };

        const pointColumns = [{
            title: lang.pointOfPartOne,
            dataIndex: 'pointOfPartOne'
        },{
            title: lang.pointOfPartTwo,
            dataIndex: 'pointOfPartTwo'
        }];
        const pointRowSelection = {
            selectedRowKeys: pointSelectedRowKeys,
            onChange: this.getPointIdsList.bind(this)
        };

        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <Card title={lang.sampleSettingOfThisPart} extra={<span onClick={this.showSampleSettingOfThisPartModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} showContent={true} data={thisSampleData} visible={thisSampleModalVisible}
                                             onQuery={this.getSamplesSettingOfThisPartData.bind(this)} onDisplay={this.hideSampleSettingOfThisPartModalClick.bind(this)}></SamplesSettingModal>
                    </Card>
                    <Card title={lang.sampleCompare} extra={<span onClick={this.showSamplesSettingCompareModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} showContent={true} data={compareSampleData} visible={compareSampleModalVisible}
                                             onQuery={this.getSamplesSettingCompareData.bind(this)} onDisplay={this.hideSamplesSettingCompareModalClick.bind(this)}></SamplesSettingModal>
                        <div className='v-part-select-form'>
                            <PartsSwitch shopId={shopId} width partId={partId} regionId={regionId} onPartIdChange={this.getPartId.bind(this)}></PartsSwitch>
                        </div>
                    </Card>
                    <Card title={lang.samplesSelect}>
                        <Table rowSelection={sampleRowSelection} columns={sampleColumns} size='small' scroll={{x:true,y:200}} pagination={false} dataSource={sampleDataSource}></Table>
                    </Card>
                    <Card title={lang.pointSelect}>
                        <Table rowSelection={pointRowSelection} columns={pointColumns} scroll={{x:true,y:200}} pagination={false} dataSource={[]}></Table>
                    </Card>
                </div>
                <div className='v-right-chart-top-tools'>
                    <RadioGroup value='bar'>
                        <Radio key="bar" value='bar'>{lang.tendencyChart}</Radio>
                        <Radio key="line" value='line'>{lang.scatter}</Radio>
                    </RadioGroup>
                    <Checkbox >{lang.showAllSamplesData}</Checkbox>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card></Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let thisSampleData = webtop.getLocalStorageItem('sampleSetting');
        //let compareSampleData = webtop.getLocalStorageItem('crossCorrelationPartsPage');
        if(thisSampleData){
            thisSampleData = webtop.jsonParse(thisSampleData);
            //compareSampleData = webtop.jsonParse(compareSampleData);
            this.setState({
                thisSampleData: thisSampleData
                //compareSampleData: compareSampleData
            });
        }
    }

    componentDidMount(){

    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {models} = nextProps;
        if(partId && !isNaN(parseInt(partId))){
            const model = models.getById(partId);
            if(model){
                const features = model.get('features');
                if(!features){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextState.dimensionId != this.state.dimensionId;
        if(isUpdate){

        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            const model = models.getById(partId);
            return model;
        }
        return null;
    }

    getPartId(partId){
        this.setState({
            dimensionId: partId
        });
    }

    getSamplesSettingOfThisPartData(values){
        this.setState({
            thisSampleData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    showSampleSettingOfThisPartModalClick(){
        this.setState({
            thisSampleModalVisible: true
        });
    }

    hideSampleSettingOfThisPartModalClick(flag){
        this.setState({
            thisSampleModalVisible: flag
        });
    }

    getPointIdsList(keys){

    }

    getSamplesSettingCompareData(values){
        this.setState({
            compareSampleData: values
        });
        webtop.setLocalStorageItem('crossCorrelationPartsPage',JSON.stringify(values));
    }

    showSamplesSettingCompareModalClick(){
        this.setState({
            compareSampleModalVisible: true
        });
    }

    hideSamplesSettingCompareModalClick(flag){
        this.setState({
            compareSampleModalVisible: flag
        });
    }

    getSampleIdsList(keys){
        console.log('keys',keys);
        this.setState({
            sampleSelectedRowKeys: keys
        });
    }
}

export default reduxUtility.connectComponent({
    component: CrossCorrelationPartsPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});