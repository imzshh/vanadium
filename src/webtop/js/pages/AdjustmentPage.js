/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Button,Table,Modal,Spin,Form,message} from 'antd';

const confirm = Modal.confirm;
const create = Form.create;

import AdjustmentFormModal from '../components/AdjustmentFormModal';
import * as adjustmentApi from '../apis/adjustmentApi';

class AdjustmentPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dataSource: null,
            isLoading: true,
            modalVisible: false,
            formModalType: 'add',
            modalData: null,
            AdjustmentFormModal: create()(AdjustmentFormModal)
        };
    }

    render(){
        const {lang,appState} = this.props;
        const {dataSource,modalVisible,formModalType,modalData,AdjustmentFormModal,isLoading} = this.state;
        const tableStyle = {
            minHeight: 300,
            height: 'calc(100vh - 240px)'
        };
        if(isLoading){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let columns = [{
            title: lang.adjustmentTime,
            dataIndex: 'time',
            width: 180
        },{
            title: lang.shimAdjustedX,
            dataIndex: 'shimAdjustedX',
            width: 80
        },{
            title: lang.shimAdjustedY,
            dataIndex: 'shimAdjustedY',
            width: 80
        },{
            title: lang.shimAdjustedZ,
            dataIndex: 'shimAdjustedZ',
            width: 80
        },{
            title: lang.shimTotalX,
            dataIndex: 'shimTotalX',
            width: 100
        },{
            title: lang.shimTotalY,
            dataIndex: 'shimTotalY',
            width: 100
        },{
            title: lang.shimTotalZ,
            dataIndex: 'shimTotalZ',
            width: 100
        },{
            title: lang.operatorName,
            dataIndex: 'operatorName',
            width: 100
        },{
            title: lang.code,
            dataIndex: 'nextCycleCode',
            width: 120
        },{
            title: lang.adjustmentReason,
            dataIndex: 'reason',
            width: 200
        }];
        let btnDisabled = true;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const sysPermission = webtopUtility.getSystemPermissions(appState);
        if(isAdmin || sysPermission['DeviceMonitoring'] != 1){
            btnDisabled = false;
        }
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: {x:1140}
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: {x:1140,y:tableStyle.height}
            };
        }
        return (
            <div className='v-hide-left-nav'>
                <div className='v-fixture-content-left'></div>
                <div className='v-fixture-tools'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleShowAddAdjustmentModal.bind(this)} disabled={btnDisabled}>{lang.addAdjustment}</Button>
                        <Button onClick={this.handleShowEditAdjustmentModal.bind(this)} disabled={btnDisabled}>{lang.menuItemEdit}</Button>
                        <Button onClick={this.handleDeleteSelectedAdjustment.bind(this)} disabled={btnDisabled}>{lang.delete}</Button>
                    </div>
                </div>
                <div className='v-fixture-content-right' ref="tableContent">
                    <Table {...tableParams} pagination={false} onRowClick={this.handleTableRowClick.bind(this)} size="middle"
                           rowClassName={this.settingRowStyle.bind(this)}/>
                    <AdjustmentFormModal visible={modalVisible} formType={formModalType} data={modalData}
                                         onIsShowModal={this.handleCancelAdjustmentFormModal.bind(this)}
                                          onSave={this.handleSaveAdjustmentFormData.bind(this)}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {fixtureId} = this.props.params;
        this.getAdjustmentDetailsOfFixture(fixtureId);
    }

    componentWillReceiveProps(nextProps){
        const {fixtureId} = nextProps.params;
        if(fixtureId != this.props.params.fixtureId){
            this.getAdjustmentDetailsOfFixture(fixtureId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowAddAdjustmentModal(){
        this.setState({
            modalVisible: true,
            formModalType: 'add',
            AdjustmentFormModal: create()(AdjustmentFormModal)
        });
    }

    handleShowEditAdjustmentModal(){
        const {lang} = this.props;
        const {modalData} = this.state;
        if(modalData){
            this.setState({
                modalVisible: true,
                formModalType: 'edit',
                AdjustmentFormModal: create()(AdjustmentFormModal)
            });
        }else{
            message.error(lang.noSelectedAdjustmentRecord);
        }
    }

    handleCancelAdjustmentFormModal(visible){
        this.setState({
            modalVisible: visible
        });
    }

    handleDeleteSelectedAdjustment(){
        const {modalData} = this.state;
        if(modalData){
            const {lang} = this.props;
            confirm({
                title: lang.sureDeleteSelectedAdjustment,
                onOk: () => {
                    this.deleteNowSelectedAdjustment(modalData);
                },
                onCancel: () => {}
            });
        }
    }

    deleteNowSelectedAdjustment(modalData){
        adjustmentApi.deleteAdjustment(modalData.key).then(({request,body}) => {
            const {lang} = this.props;
            message.success(lang.deletedSuccessfully);
            if(this.isMountedFlag){
                this.setState({
                    modalData: null
                });
            }
        }).then(() => {
            const {fixtureId} = this.props.params;
            if(fixtureId){
                this.getAdjustmentDetailsOfFixture(fixtureId);
            }
        }).catch(err => {
            this.props.setError(err)
        });
    }

    handleTableRowClick(data){
        let rowData = null;
        const {modalData} = this.state;
        if(!modalData){
            rowData = data;
        }else{
            if(modalData.key != data.key){
                rowData = data;
            }
        }
        this.setState({
            modalData: rowData
        });
    }

    handleSaveAdjustmentFormData(values){
        const {formModalType} = this.state;
        if(formModalType == 'add'){
            this.handleAddAdjustment(values);
        }else if(formModalType == 'edit'){
            this.handleEditAdjustment(values);
        }
    }

    handleAddAdjustment(data){
        const {lang} = this.props;
        const {fixtureId} = this.props.params;
        if(fixtureId){
            let options = {
                fixtureId: fixtureId,
                operatorName: data.operatorName,
                shimAdjustedX: data.shimAdjustedX,
                shimAdjustedY: data.shimAdjustedY,
                shimAdjustedZ: data.shimAdjustedZ,
                shimTotalX: data.shimTotalX,
                shimTotalY: data.shimTotalY,
                shimTotalZ: data.shimTotalZ,
                reason: data.reason,
                nextCycleCode: data.nextCycleCode,
                operatedAt: this.formatTime(data.operatedAt)
            };
            adjustmentApi.addAdjustment({adjustment: options}).then(({request,body}) => {
                message.success(lang.addSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        modalVisible: false
                    });
                }
            }).then(() => {
                this.getAdjustmentDetailsOfFixture(fixtureId);
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    handleEditAdjustment(data){
        const {lang} = this.props;
        const {fixtureId} = this.props.params;
        if(fixtureId){
            const {modalData} = this.state;
            let options = {
                fixtureAdjustmentId: modalData.id,
                adjustment: {
                    id: modalData.id,
                    fixtureId: fixtureId,
                    operatorName: data.operatorName,
                    shimAdjustedX: data.shimAdjustedX,
                    shimAdjustedY: data.shimAdjustedY,
                    shimAdjustedZ: data.shimAdjustedZ,
                    shimTotalX: data.shimTotalX,
                    shimTotalY: data.shimTotalY,
                    shimTotalZ: data.shimTotalZ,
                    reason: data.reason,
                    nextCycleCode: data.nextCycleCode,
                    operatedAt: this.formatTime(data.operatedAt)
                }
            };
            adjustmentApi.editAdjustment(options).then(({request,body}) => {
                message.success(lang.editSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        modalVisible: false
                    });
                }
            }).then(() => {
                this.getAdjustmentDetailsOfFixture(fixtureId);
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    settingRowStyle(value){
        const {modalData} = this.state;
        if(modalData){
            let className = '';
            if(modalData.key == value.key){
                className = 'v-table-tr';
            }
            return className;
        }
    }

    getAdjustmentDetailsOfFixture(fixtureId){
        this.setState({
            isLoading: true
        },() => {
            adjustmentApi.getAdjustmentDetails(fixtureId).then(({request,body}) => {
                let data = this.perfectAdjustment(body.adjustments);
                if(this.isMountedFlag){
                    this.setState({
                        dataSource: data,
                        isLoading: false
                    });
                }
            }).catch(err => {
                this.props.setError(err);
                if(this.isMountedFlag){
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }

    perfectAdjustment(data){
        let adjustmentList = [];
        if(data){
            adjustmentList = data;
            adjustmentList.forEach(item => {
                let date = item.operatedAt ? DateTime.parse(item.operatedAt).toString() : '';
                item.key = item.id;
                item.time = date;
            });
        }
        return adjustmentList;
    }

    formatTime(time){
        if(time && time.constructor === Date) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            time = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
        }
        return time;
    }
}

AdjustmentPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: AdjustmentPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});