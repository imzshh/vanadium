/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import {partPermissionsTree} from '../tree/partPermissionsTree';
import PartPermissionsTree from '../components/PartPermissionsTree';
import {Menu,Button,Tree,message} from 'antd';

class PartPermissionsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            userId: null,
            users: null,
            selectedKeys: [],
            permissions: []
        }
    }

    render(){
        const {lang} = this.props;
        const {selectedKeys,users} = this.state;

        if(users && users.length){
            users.forEach(user => {

            });
        }
        return (
            <div>
                <div className='v-left-form'>

                </div>
                <div className='v-right-chart'>
                    <PartPermissionsTree data={partPermissionsTree} selectedKeys={selectedKeys} onChange={this.handlePermissionsChange.bind(this)}>

                    </PartPermissionsTree>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        // this.getPartPermissions(partId);
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            // this.getPartPermissions(partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handlePermissionsChange(keys){
        this.setState({
            selectedKeys: keys
        });
    }

    getPartPermissions(partId){
        if(!partId){
            return;
        }
        permissionsApi.listPartPermissions(partId).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    users: body
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    saveSelectedUserPermissionsSet(){
        const {params,lang} = this.props;
        const {userId,permissions} = this.state;
        if(!params.partId || !userId){
            return;
        }
        const options = {
            modelId: partId,
            userId: userId,
            permissions: permissions
        };
        permissionsApi.editPartPermissions(options).then(({request,body}) => {
            if(this.isMountedFlag){
               message.success(lang.editSuccessfully);
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartPermissionsPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});