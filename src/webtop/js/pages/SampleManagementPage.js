/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Modal,Table,Checkbox,Pagination } from 'antd';
import {listSamples,deleteSample} from '../apis/sampleManagementApi';
import QuerySamples from '../components/QuerySamples';

const confirm = Modal.confirm;

class SampleManagementTable extends Component {
    render(){
        let {lang,sampleList} = this.props;
        let columns = [{
            title:lang.measuringTime,
            key:'measuringTime',
            dataIndex:'measuringTime',
            width:80
        },{
            title:lang.sampleCode,
            key:'code',
            dataIndex:'code',
            width:50
        },{
            title:lang.samplesType,
            key:'dataType',
            dataIndex:'dataType',
            width:50
        },{
            title:lang.allMonitoringCount,
            key:'expectedPointsCount',
            dataIndex:'expectedPointsCount',
            width:50
        },{
            title:lang.actualMonitoringPointsCount,
            key:'measuredPointsCount',
            dataIndex:'measuredPointsCount',
            width:50
        }];
        let dataType = {
            VectorAutomatic: lang.vectorAutomatic,
            VectorManual: lang.vectorManual,
            HaimaCmm: lang.haimaCmm,
            SaicCmmRtf: lang.saicCmmRtf,
            FawVwChengduDmo: lang.fawVwChengduDmo,
            FawVwChengduGapFlush: lang.fawVwChengduGapFlush,
            FawVwChengduCheckingFixture: lang.fawVwChengduCheckingFixture
        };
        sampleList.forEach((item) => {
            let arry = item.measuredAt.split('T');
            let timeArray = arry[1].split('.');
            let time = timeArray[0];
            item.measuringTime = arry[0] + ' ' + time;
            item.key = item.id;
            item.dataType = dataType[item.dataType];
        });

        return(
            <Table dataSource={sampleList} pagination={false} onRowClick={this.props.onSelectRowKey} useFixedHeader  size='middle' columns={columns} bordered/>
        )
    }
}

class SampleManagementPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            measuringDateChecked:false,
            carBodyCodeChecked:false,
            sampleChecked:true,
            partId:'',
            queryData:'',
            sampleId:'',
            pageNum:1,
            pageSize:50,
            totalCount:0,
            sampleList:[]
        }
    }

    render(){
        let {lang} = this.props;
        let {measuringDateChecked,carBodyCodeChecked,sampleChecked,sampleList,pageSize,pageNum,totalCount} = this.state;
        return (
            <div className="" style={{marginTop:'1em'}}>
                <div className="v-breadcrumb-bar">{lang.sampleManagement}</div>
                <div className="v-toolbar">
                    <Button type="primary"  onClick={this.handleDeleteSample.bind(this)}>{lang.delete}</Button>
                </div>
                <Row type='flex' justify='start' style={{margin:'1em'}}>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={measuringDateChecked} onChange={this.handleMeasuringDateChange.bind(this)}/>{lang.measuringTime}
                        </label>
                    </Col>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={carBodyCodeChecked} onChange={this.handleCarBodyCodeChange.bind(this)}/>{lang.carBodyCode}
                        </label>
                    </Col>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={sampleChecked} onChange={this.handleSampleChange.bind(this)}/>{lang.sampleValue}
                        </label>
                    </Col>
                </Row>
                <QuerySamples lang={lang} dateDisabled={measuringDateChecked} sampleValueDisabled={sampleChecked}
                                      carBodyCodeDisabled={carBodyCodeChecked} onQuery={this.handleClick.bind(this)}/>
                <SampleManagementTable lang={lang} sampleList={sampleList} onSelectRowKey={this.handleSelectSample.bind(this)}/>
                <Pagination pageSize={pageSize} current={pageNum} total={totalCount} onChange={this.handleChangePage.bind(this)}/>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        this.setState({
            partId: modelId,
            queryData: ''
        });
        let options = {
            measuredAtFrom: '',
            measuredAtTo: '',
            partId: modelId,
            codes: '',
            pageNum:1,
            pageSize:50,
            limit: 50
        };
        this.handleGetSamples(options);
    }

    handleSelectSample(selectRow,index){
        this.setState({
            sampleId:selectRow.id
        });
    }

    handleClick(values){
        this.setState({
            queryData:values
        });
        let {partId} = this.state;
        if(partId){
            values.partId = partId;
            values.pageNum = 1;
            values.pageSize = 50;
            this.handleGetSamples(values);
        }
    }

    handleChangePage(page){
        let {partId,queryData} = this.state;
        console.log(page);
        if(partId){
            if(queryData){
                queryData.partId = partId;
                queryData.pageNum = page;
                queryData.pageSize = 50;
            }else{
                queryData = {
                    measuredAtFrom: '',
                    measuredAtTo: '',
                    partId: partId,
                    codes: '',
                    pageNum:page,
                    pageSize:50,
                    limit: 50
                }
            }
            this.handleGetSamples(queryData);
        }
    }

    handleGetSamples(options){
        listSamples(options).then(({response,body}) => {
            let obj = body.samples;
            this.setState({
                pageNum:obj.pageNum,
                pageSize:obj.pageSize,
                totalCount:obj.totalCount,
                sampleList:obj.list
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleDeleteSample(){
        let {lang} = this.props;
        let sampleId = this.state.sampleId;
        if(sampleId){
            confirm({
                title: lang.confirmDeleteSample,
                onOk() {
                    deleteSample(sampleId).then(({response,body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).catch(err => {
                        this.props.setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }

    handleMeasuringDateChange(e){
        this.setState({
            measuringDateChecked:e.target.checked
        });
    }

    handleCarBodyCodeChange(e){
        this.setState({
            carBodyCodeChecked:e.target.checked
        });
    }

    handleSampleChange(e){
        this.setState({
            sampleChecked:e.target.checked
        });
    }
}

export default reduxUtility.connectComponent({
    component: SampleManagementPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'regions'
    ],
    actionProps: [
        'setError'
    ]
});