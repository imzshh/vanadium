/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,message} from 'antd';

class SettingFixtureNameModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            fixtureCode: ''
        };
        this.stationCode = null;
    }

    render(){
        const {lang,visible,stations} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stations);
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };

        return (
            <Modal title={lang.addStation} visible={visible} onOk={this.handleSettingFixtureNameOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={`${lang.station}:`}>
                            <p className="ant-form-text">{this.stationCode}</p>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={`${lang.benchmarkCode}:`}>
                            <Input value={fixtureCode} onChange={this.handleFixtureCodeChange.bind(this)}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.setState({
                fixtureCode: data.name
            });
        }
    }

    componentWillReceiveProps(nextProps){
        const {visible,data} = nextProps;
        if(visible != this.props.visible && visible){
            if(data){
                this.setState({
                    fixtureCode: data.name
                });
            }else{
                this.setState({
                    fixtureCode: ''
                });
            }
        }
    }

    handleFixtureCodeChange(e){
        this.setState({
            fixtureCode: e.target.value
        });
    }

    handleSettingFixtureNameOk(){
        const {stations,onChange,onShowModal,data} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(stations);
        if(onChange){
            let obj = {
                stationCode: this.stationCode,
                fixtureCode: fixtureCode
            };
            if(data){
                obj = Object.assign({},data,obj);
            }
            onChange(obj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    loopShops(stations){
        const {stationId} = this.props;
        stations && stations.map(station => {
            if(station.get('id') == stationId){
                this.stationCode = station.get('name');
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: SettingFixtureNameModal,
    stateProps: [
        'lang',
        'stationGroups',
        'stations',
    ],
    actionProps: [
        'setError',
        'listStationsRequest'
    ]
});