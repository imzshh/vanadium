/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';

class ShopSwitch extends Component {
    render(){
        const {groups,shopId,lang} = this.props;
        let code = {};
        let shopCode = lang.noSelectedShop;
        const loop = (groups,code) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                let type = group.get('type');
                if(type == 'company'){
                    code.company = group.get('code');
                }
                if(type == 'plant'){
                    code.plant = group.get('code');
                }
                if (type == 'shop' && shopId == group.get('id')) {
                    shopCode = code.company + '/' + code.plant + '/' + group.get('code');
                }
                const subGroups = group.get('subGroups');
                if(subGroups){
                    loop(subGroups,code);
                }
            });
        };

        loop(groups,code);

        return(
            <div>
                <span>{shopCode}</span><Link to={'/launchpad'} style={{marginLeft: '5px',color:'#3CBEFE'}}>{lang.shopSwitch}</Link>
            </div>
        )
    }

    componentWillMount() {
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }
}

export default reduxUtility.connectComponent({
    component: ShopSwitch,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});