/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Button,Table,Modal,Form,Spin,message} from 'antd';

const confirm = Modal.confirm;
const create = Form.create;

import CalibrationFormModal from '../components/CalibrationFormModal';
import * as calibrationApi from '../apis/calibrationApi';

class CalibrationPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dataSource: null,
            isLoading: true,
            modalVisible: false,
            formModalType: 'add',
            modalData: null,
            CalibrationFormModal: create()(CalibrationFormModal)
        };
    }

    render(){
        const {lang,appState} = this.props;
        const {dataSource,modalVisible,formModalType,modalData,CalibrationFormModal,isLoading} = this.state;
        const tableStyle = {
            minHeight: 300,
            height: 'calc(100vh - 250px)'
        };
        if(isLoading){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let columns = [{
            title: lang.calibrationTime,
            dataIndex: 'time',
            width: 200
        },{
            title: 'X',
            dataIndex: 'calibratedX',
            width: 100
        },{
            title: 'Y',
            dataIndex: 'calibratedY',
            width: 100
        },{
            title: 'Z',
            dataIndex: 'calibratedZ',
            width: 100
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
            scroll: {x:500}
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: {x:500,y:tableStyle.height}
            };
        }
        return (
            <div className='v-hide-left-nav'>
                <div className='v-fixture-content-left'></div>
                <div className='v-fixture-tools'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleShowAddCalibrationModal.bind(this)} disabled={btnDisabled}>{lang.addCalibration}</Button>
                        <Button onClick={this.handleShowEditCalibrationModal.bind(this)} disabled={btnDisabled}>{lang.menuItemEdit}</Button>
                        <Button onClick={this.handleDeleteSelectedCalibration.bind(this)} disabled={btnDisabled}>{lang.delete}</Button>
                    </div>
                </div>
                <div className='v-fixture-content-right' ref="tableContent">
                    <Table {...tableParams} pagination={false} onRowClick={this.handleTableRowClick.bind(this)}
                           size='middle' rowClassName={this.settingRowStyle.bind(this)}/>
                    <CalibrationFormModal visible={modalVisible} formType={formModalType} data={modalData}
                                          onIsShowModal={this.handleCancelCalibrationFormModal.bind(this)}
                                          onSave={this.handleSaveCalibrationFormData.bind(this)}/>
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
        this.getCalibrationDetailsOfFixture(fixtureId);
    }

    componentWillReceiveProps(nextProps){
        const {fixtureId} = nextProps.params;
        if(fixtureId != this.props.params.fixtureId){
            this.getCalibrationDetailsOfFixture(fixtureId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowAddCalibrationModal(){
        this.setState({
            modalVisible: true,
            formModalType: 'add',
            CalibrationFormModal: create()(CalibrationFormModal)
        });
    }

    handleShowEditCalibrationModal(){
        const {lang} = this.props;
        const {modalData} = this.state;
        if(modalData){
            this.setState({
                modalVisible: true,
                formModalType: 'edit',
                CalibrationFormModal: create()(CalibrationFormModal)
            });
        }else{
            message.error(lang.noSelectedCalibrationRecord);
        }
    }

    handleCancelCalibrationFormModal(visible){
        this.setState({
            modalVisible: visible
        });
    }

    handleDeleteSelectedCalibration(){
        const {modalData} = this.state;
        if(modalData){
            const {lang} = this.props;
            confirm({
                title: lang.sureDeleteSelectedCalibration,
                onOk: () => {
                    this.deleteNowSelectedCalibration(modalData);
                },
                onCancel: () => {}
            });
        }
    }

    deleteNowSelectedCalibration(modalData){
        calibrationApi.deleteCalibration(modalData.key).then(({request,body}) => {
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
                this.getCalibrationDetailsOfFixture(fixtureId);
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

    handleSaveCalibrationFormData(values){
        const {formModalType} = this.state;
        if(formModalType == 'add'){
            this.handleAddCalibration(values);
        }else if(formModalType == 'edit'){
            this.handleEditCalibration(values);
        }
    }

    handleAddCalibration(data){
        const {lang} = this.props;
        const {fixtureId} = this.props.params;
        if(fixtureId){
            let options = {
                fixtureId: fixtureId,
                operatorName: data.operatorName,
                calibratedX: data.calibratedX,
                calibratedY: data.calibratedY,
                calibratedZ: data.calibratedZ,
                operatedAt: this.formatTime(data.operatedAt)
            };
            calibrationApi.addCalibration({calibration: options}).then(({request,body}) => {
                message.success(lang.addSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        modalVisible: false
                    });
                }
            }).then(() => {
                this.getCalibrationDetailsOfFixture(fixtureId);
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    handleEditCalibration(data){
        const {lang} = this.props;
        const {fixtureId} = this.props.params;
        if(fixtureId){
            const {modalData} = this.state;
            let options = {
                fixtureCalibrationId: modalData.id,
                calibration: {
                    id: modalData.id,
                    fixtureId: fixtureId,
                    operatorName: data.operatorName,
                    calibratedX: data.calibratedX,
                    calibratedY: data.calibratedY,
                    calibratedZ: data.calibratedZ,
                    operatedAt: this.formatTime(data.operatedAt)
                }
            };
            calibrationApi.editCalibration(options).then(({request,body}) => {
                message.success(lang.editSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        modalVisible: false
                    });
                }
            }).then(() => {
                this.getCalibrationDetailsOfFixture(fixtureId);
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

    getCalibrationDetailsOfFixture(fixtureId){
        this.setState({
            isLoading: true
        },() => {
            calibrationApi.getCalibrationDetails(fixtureId).then(({request,body}) => {
                let data = this.perfectCalibration(body.calibrations);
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

    perfectCalibration(data){
        let calibrationList = [];
        if(data){
            calibrationList = data;
            calibrationList.forEach(item => {
                let date = item.operatedAt ? DateTime.parse(item.operatedAt).toString() : '';
                item.key = item.id;
                item.time = date;
            });
        }
        return calibrationList;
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

CalibrationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CalibrationPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});