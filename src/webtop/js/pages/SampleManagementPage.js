/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,message,Modal,Table,Card,Pagination } from 'antd';
import {listPagedCycles,deleteCycle} from '../apis/cyclesApi';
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
            sampleList:null,
            isLoading : false
        };
    }

    render(){
        let {lang,params} = this.props;
        let {sampleList,pageSize,totalCount,sampleFormData} = this.state;
        const pagination = {
            pageSize: pageSize,
            total: totalCount
        };
        const tableHeight = 'calc(100vh - 210px)';
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className="v-btn">
                        <div className="v-query-btn">
                            <Button type="primary"  loading={this.state.isLoading} onClick={this.handleQuerySamples.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <SamplesTable sampleList={sampleList} params={params} pagination={pagination} onSelectRowKey={this.handleSelectSample.bind(this)}
                                  height={tableHeight} onPageChange={this.handleChangePage.bind(this)} onDelete={this.handleDeleteSample.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        if(sampleFormData){
            sampleFormData = webtop.jsonParse(sampleFormData);
            this.setState({
                sampleFormData: sampleFormData
            },() => {
                this.getQueryData(1,this.props);
            });
        }
    }

    componentWillReceiveProps(nextProps) {
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getQueryData(1,nextProps);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectSample(selectRow){
        let sampleId = selectRow.id;
        this.setState({
            sampleId:sampleId
        });
        const {partId,regionId} = this.props.params;
        const {routes} = this.props;
        let part_id = '',region_id = '';
        if(partId){
            part_id = partId;
        }
        if(regionId){
            region_id = regionId;
        }
        let sampleDetailUrl = `/parts/`;
        if(part_id){
            sampleDetailUrl = `/parts/${part_id}/`;
        }
        if(region_id){
            sampleDetailUrl = `/parts/${part_id}/regions/${region_id}/`;
        }
        sampleDetailUrl = sampleDetailUrl + `samples/sampleDetail/${sampleId}`;
        this.context.router.push(sampleDetailUrl);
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
        if(!partId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        let options = {
            modelId: partId,
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            pageSize: 50,
            pageNum: pageNum,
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
        if (this.state.isLoading) {return false;}
        this.setState({
            isLoading : true
        },() => {
            listPagedCycles(options).then(({response,body}) => {
                let obj = body.cycles;
                if(this.isMountedFlag){
                    this.setState({
                        pageNum: obj.pageNum,
                        pageSize: obj.pageSize,
                        totalCount: obj.totalCount,
                        sampleList: obj.list,
                        isLoading : false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({isLoading : false});
                }
                this.props.setError(err);
            });
        });
    }

    handleDeleteSample(sampleId){
        let {lang} = this.props;
        if(sampleId){
            confirm({
                title: lang.confirmDeleteSample,
                onOk:()=>{
                    deleteCycle(sampleId).then(({response,body}) => {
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

SampleManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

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