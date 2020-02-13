/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component} from 'react';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import LoadingControl from 'LoadingControl';
import {message,Table,Modal} from 'antd';

import * as dimensionsApi from '../apis/dimensionsApi';
import * as modelApi from '../apis/modelApi';

class DeletedMonitoringTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            deletedFeatures: []
        };
    }

    render(){
        const {lang, visible} = this.props;
        const {deletedFeatures, isLoading} = this.state;

        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name',
            width: 100
        },{
            title:lang.description,
            dataIndex:'description',
            width: 150
        },{
            title:lang.deleteTime,
            dataIndex:'deletedAt',
            width: 150
        },{
            title: lang.operation,
            width: 160,
            render: this.operationColumnRenderer.bind(this)
        }];
        const bodyStyle = {
            height: 300,
            overflow:'auto'
        };
        let dataSource = this.handleFormatFeatures(deletedFeatures);
        let tableParams = {
            dataSource: [],
            columns: columns
        };
        if(dataSource && dataSource.length){
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: bodyStyle,
                scroll: {x:560,y:bodyStyle.height}
            };
        }
        return(
            <ModalControl width={600} maskClosable={false} title={lang.deletedMonitoring} visible={visible}
                   footer={null} onCancel={this.handleDeletedMonitoringCancel.bind(this)}>
                {
                    isLoading ? <div style={{height: 340}}>
                        <LoadingControl isLoading={isLoading}/>
                    </div>
                        :
                    <Table {...tableParams} size='middle' pagination={false} style={{height: 340}}/>
                }
            </ModalControl>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps){
        const {visible} = this.props;
        if(visible != nextProps.visible && visible){
            this.setState({
                isLoading: true
            },() => {
                this.getDeletedMonitoringList();
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    operationColumnRenderer(text,data,index){
        const {lang} = this.props;
        return (
            <div>
                <a onClick={(e) => this.recoverDimensions(e,data)}>{lang.recovery}</a>&nbsp;
                <a onClick={(e) => this.permanentlyDeleteDimensions(e,data)}>{lang.permanentlyDelete}</a>
            </div>
        )
    }

    recoverDimensions(e,data){
        e.preventDefault();
        const {lang, partId, getModelDetailRequest} = this.props;
        if(data.key){
            const options = {
                dimensionId: data.key
            };
            dimensionsApi.recoverDimension(options).then(({response,body}) => {
                message.success(lang.recoverSuccessfully);
            }).then(() => {
                this.isMountedFlag && this.setState({
                    isLoading: true
                },() => {
                    this.getDeletedMonitoringList();
                });
            }).then(() => {
                partId && getModelDetailRequest({modelId: partId});
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    permanentlyDeleteDimensions(e,data){
        e.preventDefault();
        const {lang, partId, getModelDetailRequest} = this.props;
        if(data.key){
            dimensionsApi.deleteDimensions([data.key], true).then(({response,body}) => {
                message.success(lang.deletedSuccessfully);
            }).then(() => {
                this.isMountedFlag && this.setState({
                    isLoading: true
                },() => {
                    this.getDeletedMonitoringList();
                });
            }).then(() => {
                partId && getModelDetailRequest({modelId: partId});
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleFormatFeatures(dimensions){
        let dataSource = [];
        if(dimensions){
            dimensions.forEach(dimension => {
                let obj ={};
                let delDate = dimension.deletedAt;
                if(delDate){
                    delDate = DateTime.parse(delDate).toString();
                }
                obj.name = dimension.name;
                obj.key = dimension.id;
                obj.description = dimension.description;
                obj.deletedAt = delDate;
                dataSource.push(obj);
            });
        }
        return dataSource;
    }

    handleDeletedMonitoringCancel(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    getDeletedMonitoringList(){
        const {partId, setError} = this.props;
        if(partId){
            modelApi.listDeletedFeatures(partId).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        deletedFeatures: body.dimensions,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        isLoading: false
                    });
                    setError(err);
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: DeletedMonitoringTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});