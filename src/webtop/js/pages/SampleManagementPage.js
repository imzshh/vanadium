/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Row,Col,message,Modal,Table,Card,Pagination } from 'antd';
import {listSamples,deleteSample} from '../apis/sampleManagementApi';
import SamplesSettingCard from '../components/SamplesSettingCard';
import SamplesTable from '../components/SamplesTable';

const confirm = Modal.confirm;

class SampleManagementPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            sampleId:'',
            pageNum:1,
            pageSize:50,
            totalCount:0,
            sampleList:[]
        }
    }

    render(){
        let {lang} = this.props;
        let {sampleList,pageSize,totalCount,sampleFormData} = this.state;
        const pagination = {
            pageSize: pageSize,
            total: totalCount
        };
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className="v-btn">
                        <Button type="primary"  onClick={this.handleQuerySamples.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleDeleteSample.bind(this)}>{lang.delete}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <SamplesTable lang={lang} sampleList={sampleList} pagination={pagination} onSelectRowKey={this.handleSelectSample.bind(this)}
                                  onPageChange={this.handleChangePage.bind(this)}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        if(sampleFormData){
            sampleFormData = webtop.jsonParse(sampleFormData);
            this.setState({
                sampleFormData: sampleFormData
            });
        }
    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {sampleFormData} = this.state;
        this.getQueryData(1,sampleFormData,partId);
    }

    handleSelectSample(selectRow){
        this.setState({
            sampleId:selectRow.id
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
        const {partId} = this.props.params;
        this.getQueryData(1,values,partId);
    }

    getQueryData(pageNum,data,partId){
        if(!partId || isNaN(parseInt(partId)) || !data){
            return;
        }
        let options = {
            measuredAtFrom: data.timeFrom,
            measuredAtTo: data.timeTo,
            partId: partId,
            codes: data.codes,
            pageNum: pageNum,
            pageSize: 50,
            limit: data.limit
        };
        this.handleGetSamples(options);
    }

    handleQuerySamples(){
        const {partId} = this.props.params;
        const {sampleFormData} = this.state;
        this.getQueryData(1,sampleFormData,partId);
    }

    handleChangePage(page){
        const {partId} = this.props.params;
        const {sampleFormData} = this.state;
        this.getQueryData(page.current,sampleFormData,partId);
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