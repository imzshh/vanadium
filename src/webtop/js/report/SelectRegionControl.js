/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Icon,Modal,message} from 'antd';

import PartsTree from '../components/PartsTree';

class SelectRegionControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            regionId: ''
        }
    }

    render(){
        const {lang,value} = this.props;
        const {modalVisible} = this.state;
        let btnTitle = this.parseRegion() || lang.selectRegion;
        return (
            <div>
                <Modal maskClosable={false} title={lang.selectRegion} visible={modalVisible}
                       onCancel={this.handleHideModal.bind(this)} onOk={this.handleSureSelectedRegion.bind(this)}>
                    <PartsTree onlyPart={false} regionId={value} onSelect={this.handleSelectedRegionId.bind(this)}/>
                </Modal>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className="v-report-delete-btn" onClick={this.handleCancelRegionId.bind(this)}><Icon type="close-circle-o" /></span>
            </div>
        )
    }

    componentDidMount(){
        const {listPartsRequest,parts} = this.props;
        this.isMountedFlag = true;
        if(!parts || !parts.count()){
            listPartsRequest && listPartsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    parseRegion(){
        const {parts,value} = this.props;
        if(!value || !parts || !parts.count()){
            return null;
        }
        let regionName = '';
        parts.forEach(part => {
            const regions = part.get('regions');
            regions && regions.forEach(region => {
                if(value == region.get('id')){
                    regionName = region.get('code') || region.get('name');
                }
            });
        });
        return regionName;
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleSureSelectedRegion(){
        const {onChange} = this.props;
        const {regionId} = this.state;
        onChange && onChange(regionId);
    }

    handleSelectedRegionId(key){
        let value = '';
        if(key){
            const keys = key.split('_');
            if(keys[0] == 'region'){
                value = keys[1] ? parseInt(keys[1],10) : keys[1];
                this.setState({
                    regionId: value
                });
            }
        }
    }

    handleCancelRegionId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: SelectRegionControl,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});