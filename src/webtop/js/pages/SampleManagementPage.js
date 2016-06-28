/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Modal,Table,Card,Pagination } from 'antd';
import {listSamples,deleteSample} from '../apis/sampleManagementApi';
import SamplesSettingModal from '../components/SamplesSettingModal';

const confirm = Modal.confirm;

class SampleManagementTable extends Component {
    render(){
        let {lang,sampleList,pagination} = this.props;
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
            <Table dataSource={sampleList} pagination={pagination} onRowClick={this.props.onSelectRowKey} onChange={this.props.onPageChange} useFixedHeader  size='middle' columns={columns} bordered/>
        )
    }
}

class SampleManagementPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleVisible: false,
            sampleFormData: null,
            sampleId:'',
            pageNum:1,
            pageSize:50,
            totalCount:0,
            sampleList:[]
        }
    }

    render(){
        let {lang} = this.props;
        let {sampleList,pageSize,pageNum,totalCount,sampleVisible} = this.state;
        const pagination = {
            pageSize: pageSize,
            total: totalCount
        };
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                    </Card>
                    <div className="v-btn">
                        <Button type="primary"  onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleDeleteSample.bind(this)}>{lang.delete}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <SampleManagementTable lang={lang} sampleList={sampleList} pagination={pagination} onSelectRowKey={this.handleSelectSample.bind(this)} onPageChange={this.handleChangePage.bind(this)}/>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {sampleFormData} = this.state;
        if(!partId || isNaN(parseInt(partId)) || !sampleFormData){
            return;
        }
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            partId: partId,
            codes: sampleFormData.codes,
            pageNum:1,
            pageSize:50,
            limit: sampleFormData.limit
        };
        this.handleGetSamples(options);
    }

    handleSelectSample(selectRow){
        this.setState({
            sampleId:selectRow.id
        });
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true
        });
    }

    getFormData(values){
        this.setState({
            sampleFormData: values
        });
    }

    handleQuery(){
        const {partId} = this.props.params;
        const {sampleFormData} = this.state;
        if(!partId || isNaN(parseInt(partId)) || !sampleFormData){
            return;
        }
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            partId: partId,
            codes: sampleFormData.codes,
            pageNum: 1,
            pageSize: 50,
            limit: sampleFormData.limit
        };
        this.handleGetSamples(options);
    }

    handleChangePage(page){
        const {partId} = this.props.params;
        const {sampleFormData} = this.state;
        if(!partId || isNaN(parseInt(partId)) || !sampleFormData){
            return;
        }
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            partId: partId,
            codes: sampleFormData.codes,
            pageNum: page.current,
            pageSize: 50,
            limit: sampleFormData.limit
        };
        this.handleGetSamples(options);
    }

    handleGetSamples(options){
        listSamples(options).then(({response,body}) => {
            let obj = body.samples;
            console.log('gggggg',obj.totalCount);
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
                onOk:()=>{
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