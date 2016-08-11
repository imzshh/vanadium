/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ReactDOM from 'react-dom';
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
            sampleList:[],
            tableHeight: null
        }
    }

    render(){
        let {lang} = this.props;
        let {sampleList,pageSize,totalCount,sampleFormData,tableHeight} = this.state;
        const pagination = {
            pageSize: pageSize,
            total: totalCount
        };
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className="v-btn">
                        <div className="v-query-btn">
                            <Button type="primary"  onClick={this.handleQuerySamples.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart' ref='tableContent'>
                    <SamplesTable sampleList={sampleList} pagination={pagination} onSelectRowKey={this.handleSelectSample.bind(this)}
                                  height={tableHeight} onPageChange={this.handleChangePage.bind(this)} onDelete={this.handleDeleteSample.bind(this)}/>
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

    componentDidMount(){
        let myDiv = ReactDOM.findDOMNode(this.refs.tableContent);
        this.setState({
            tableHeight: myDiv.offsetHeight - 100
        });
        this.getQueryData(1,this.props);
    }

    componentWillReceiveProps(nextProps){
        let myDiv = ReactDOM.findDOMNode(this.refs.tableContent);
        const {tableHeight} = this.state;
        if(myDiv){
            window.addEventListener('resize',() => {
                if(tableHeight != myDiv.offsetHeight){
                    this.setState({
                        tableHeight: myDiv.offsetHeight - 100
                    });
                }
            });
        }
    }

    componentWillUpdate(nextProps) {
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getQueryData(1,nextProps);
        }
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
    }

    getQueryData(pageNum,nowProps){
        const {partId} = nowProps.params;
        const {sampleFormData} = this.state;
        if(!partId || isNaN(parseInt(partId))){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        let options = {
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            partId: partId,
            codes: sampleFormData.codes,
            pageNum: pageNum,
            pageSize: 50,
            limit: sampleFormData.limit
        };
        this.handleGetSamples(options);
    }

    handleQuerySamples(){
        this.getQueryData(1,this.props);
    }

    handleChangePage(page){
        this.getQueryData(page.current,this.props);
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

    handleDeleteSample(sampleId){
        let {lang} = this.props;
        if(sampleId){
            confirm({
                title: lang.confirmDeleteSample,
                onOk:()=>{
                    deleteSample(sampleId).then(({response,body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).then(() => {
                        this.getQueryData(1,this.props);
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