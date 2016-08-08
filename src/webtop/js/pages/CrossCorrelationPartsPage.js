/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,Table,message} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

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
            firstSamples: null,
            secondSamples: null,
            firstDimensions: null,
            secondDimensions: null,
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
            },
            secondPartId: null
        }
    }

    render(){

        const {lang} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        const {thisSampleData,thisSampleModalVisible,compareSampleModalVisible,compareSampleData,sampleSelectedRowKeys,pointSelectedRowKeys,secondPartId} = this.state;
        const sampleColumns = [{
            title: lang.sampleOfPartOne,
            dataIndex: 'firstSampleCode',
            render: (text,data,index) => {
                return <span onClick={this.handleSwitchFirstSample.bind(this,data,index)}>{data.firstSampleCode}</span>;
            }
        },{
            title: lang.sampleOfPartTwo,
            dataIndex: 'secondSampleCode'
        }];
        const sampleDataSource = this.trimSamplesList();

        const sampleRowSelection = {
            selectedRowKeys: sampleSelectedRowKeys,
            onChange: this.getSampleIdsList.bind(this)
        };

        const pointColumns = [{
            title: lang.pointOfPartOne,
            dataIndex: 'firstDimensionCode'
        },{
            title: lang.pointOfPartTwo,
            dataIndex: 'secondDimensionCode'
        }];
        const pointDataSource = this.trimDimensionsList();
        const pointRowSelection = {
            selectedRowKeys: pointSelectedRowKeys,
            onChange: this.getPointIdsList.bind(this)
        };
        const cardTitleHtml = <div>
                <RadioGroup value='bar'>
                    <RadioButton key="bar" value='bar'>{lang.tendencyChart}</RadioButton>
                    <RadioButton key="line" value='line'>{lang.scatter}</RadioButton>
                </RadioGroup>
                <div style={{display:'inline-block',marginLeft:'10px'}}>
                    <Checkbox>{lang.showAllSamplesData}</Checkbox>
                </div>
                </div>;
        const cardButtonHtml = <a>{lang.export}</a>;

        return (
            <div>
                <div className='v-left-form '>
                    <Card title={lang.sampleSettingOfThisPart} extra={<span onClick={this.showSampleSettingOfThisPartModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} showContent={true} data={thisSampleData} visible={thisSampleModalVisible}
                                             onQuery={this.getSamplesSettingOfThisPartData.bind(this)} onDisplay={this.hideSampleSettingOfThisPartModalClick.bind(this)}></SamplesSettingModal>
                    </Card>
                    <Card title={lang.sampleCompare} extra={<span onClick={this.showSamplesSettingCompareModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} showContent={true} data={compareSampleData} visible={compareSampleModalVisible}
                                             onQuery={this.getSamplesSettingCompareData.bind(this)} onDisplay={this.hideSamplesSettingCompareModalClick.bind(this)}></SamplesSettingModal>
                        <div className='v-part-select-form'>
                            <PartsSwitch shopId={shopId} width partId={secondPartId} showItem='part'
                                         onPartIdChange={this.handleGetPartId.bind(this)}></PartsSwitch>
                        </div>
                    </Card>
                    <Card title={lang.samplesSelect}>
                        <Table rowSelection={sampleRowSelection} onRowClick={this.handleSampleTableRowClick.bind(this)} columns={sampleColumns} size='middle' scroll={{x:true,y:200}}
                               style={{margin:'-10px'}} pagination={false} dataSource={sampleDataSource}></Table>
                    </Card>
                    <Card title={lang.pointSelect}>
                        <Table rowSelection={pointRowSelection} onRowClick={this.handlePointTableRowClick.bind(this)} columns={pointColumns} size='middle' scroll={{x:true,y:200}}
                               style={{margin:'-10px'}} pagination={false} dataSource={pointDataSource}></Table>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary">{lang.query}</Button>
                        </div>
                    </div>

                </div>
                <div className='v-right-chart'>
                    <Card title={cardTitleHtml} extra={cardButtonHtml}>

                    </Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let thisSampleData = webtop.getLocalStorageItem('sampleSetting');
        if(thisSampleData){
            thisSampleData = webtop.jsonParse(thisSampleData);
            this.setState({
                thisSampleData: thisSampleData
            });
        }
    }

    componentDidMount(){
        const {thisSampleData} = this.state;
        this.getSamplesByFirstPart(this.props.params,thisSampleData);
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        const {groups} = nextProps;
        if(groups){
            if(partId && !isNaN(parseInt(partId))){
                const {models} = nextProps;
                const model = models.getById(partId);
                if(model){
                    const features = model.get('features');
                    if(!features){
                        this.props.getModelDetailRequest({modelId:partId});
                    }
                }
            }
        }else{
            this.props.listGroupsRequest();
        }
    }

    componentWillUpdate(nextProps,nextState){
        const {partId} = nextProps.params;
        const isUpdate = partId != this.props.params.partId;
        if(isUpdate){
            const {thisSampleData} = nextState;
            this.getSamplesByFirstPart(nextProps.params,thisSampleData);
        }
    }

    handleSwitchFirstSample(data,index){
        console.log(data,index);
    }

    getSamplesByFirstPart(params,values){
        const {partId} = params;
        const options = {
            modelId: partId,
            measuredAtFrom: values.timeFrom,
            measuredAtTo: values.timeTo,
            codes: values.codes,
            limit: values.limit
        };
        correlationApi.listCycles(options).then(({request,body}) => {
            this.setState({
                firstSamples: body.cycles
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSamplesBySecondPart(params,values){
        const {secondPartId} = params;
        const options = {
            modelId: secondPartId,
            measuredAtFrom: values.timeFrom,
            measuredAtTo: values.timeTo,
            codes: values.codes,
            limit: values.limit
        };
        correlationApi.listCycles(options).then(({request,body}) => {
            this.setState({
                secondSamples: body.cycles
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getPoints(partId){
        let points = [];
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            let features = [];
            const model = models.getById(partId);
            if(model){
                features = model.get('features') || [];
            }
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let featureName = feature.get('name');
                    if(dimension.get('code')){
                        featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                    }
                    let obj = {
                        name: featureName,
                        id: dimension.get('id')
                    };
                    points.push(obj);
                });
            });
        }
        return points;
    }

    getDimensionsList(){
        const {partId} = this.props.params;
        const {secondPartId} = this.state;
        const firstDimensions = this.getPoints(partId);
        const secondDimensions = this.getPoints(secondPartId);
        return {firstDimensions:firstDimensions,secondDimensions:secondDimensions};
    }

    trimSamplesList(){
        const {firstSamples,secondSamples} = this.state;
        let equalSamples = [],firstNoEqual = [],secondNoEqual = [],newSecondSamples = [];
        if(secondSamples && secondSamples.length){
            newSecondSamples = [].concat(secondSamples);
        }
        if(firstSamples && firstSamples.length){
            firstSamples.forEach(firstItem => {
                let firstIsAdd = true;
                let objTwo = {
                    key: `firstSample_${firstItem.id}`,
                    firstSampleCode: firstItem.code
                };
                newSecondSamples.forEach((secondItem,index) => {
                    if(firstItem.id == secondItem.id){
                        firstIsAdd = false;
                        newSecondSamples.splice(index,1);
                        let objOne = {
                            key: `firstSample_${firstItem.id}_secondSample_${secondItem.id}`,
                            firstSampleCode: firstItem.code,
                            secondSampleCode: secondItem.code
                        };
                        equalSamples.push(objOne);
                    }
                });
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        newSecondSamples.forEach(item => {
            let secondObj = {
                key: `secondSample_${item.id}`,
                secondSampleCode: item.code
            };
            secondNoEqual.push(secondObj);
        });
        let samplesList1 = equalSamples.concat(firstNoEqual);
        let samplesList2 = samplesList1.concat(secondNoEqual);
        return samplesList2;
    }

    trimDimensionsList(){
        const {firstDimensions,secondDimensions} = this.getDimensionsList();
        let equalDimensions = [],firstNoEqual = [],secondNoEqual = [],newSecondDimensions = [];
        if(secondDimensions && secondDimensions.length){
            newSecondDimensions = [].concat(secondDimensions);
        }
        if(firstDimensions && firstDimensions.length){
            firstDimensions.forEach(firstItem => {
                let firstIsAdd = true;
                let objTwo = {
                    key: `firstDimension_${firstItem.id}`,
                    firstDimensionCode: firstItem.name
                };
                newSecondDimensions.forEach((secondItem,index) => {
                    if(firstItem.id == secondItem.id){
                        firstIsAdd = false;
                        newSecondDimensions.splice(index,1);
                        let objOne = {
                            key: `firstDimension_${firstItem.id}_secondDimension_${secondItem.id}`,
                            firstDimensionCode: firstItem.name,
                            secondDimensionCode: secondItem.name
                        };
                        equalDimensions.push(objOne);
                    }
                });
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        newSecondDimensions.forEach(item => {
            let secondObj = {
                key: `secondDimension_${item.id}`,
                secondDimensionCode: item.name
            };
            secondNoEqual.push(secondObj);
        });
        let dimensionsList1 = equalDimensions.concat(firstNoEqual);
        let dimensionsList2 = dimensionsList1.concat(secondNoEqual);
        return dimensionsList2;
    }

    handleSampleTableRowClick(value){
        const {sampleSelectedRowKeys} = this.state;
        let keys = [].concat(sampleSelectedRowKeys);
        if(keys.indexOf(value.key) == -1){
            keys.push(value.key);
        }else{
            keys.splice(keys.indexOf(value.key),1);
        }
        this.setState({
            sampleSelectedRowKeys: keys
        });
    }

    handlePointTableRowClick(value){
        const {pointSelectedRowKeys} = this.state;
        let keys = [].concat(pointSelectedRowKeys);
        if(keys.indexOf(value.key) == -1){
            keys.push(value.key);
        }else{
            keys.splice(keys.indexOf(value.key),1);
        }
        this.setState({
            pointSelectedRowKeys: keys
        });
    }

    handleGetPartId(partId){
        const {secondPartId} = this.state;
        if(partId == secondPartId){
            return;
        }
        this.setState({
            secondPartId: partId
        });
        const {compareSampleData} = this.state;
        this.getSamplesBySecondPart({secondPartId:partId},compareSampleData);
    }

    getSamplesSettingOfThisPartData(values){
        this.getSamplesByFirstPart(this.props.params,values);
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
        this.getSamplesBySecondPart(this.state,values);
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
        'groups',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listGroupsRequest'
    ]
});